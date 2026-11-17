<?php

namespace App\Services\Fines;

use App\Domain\Fines\Fine;
use App\Domain\Fines\FineReset;
use App\Models\User;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class ResetFines
{
    public function preview(User $actor): array
    {
        $this->authorize($actor);
        $rows = $this->rows();

        return [...$this->totals($rows), 'token' => Crypt::encryptString(json_encode([
            'actor_id' => $actor->id,
            'request_key' => (string) Str::uuid(),
            'fingerprint' => $this->fingerprint($rows),
            'expires_at' => now()->addMinutes(10)->timestamp,
        ], JSON_THROW_ON_ERROR))];
    }

    public function execute(User $actor, array $data): FineReset
    {
        $this->authorize($actor);
        try {
            $review = json_decode(Crypt::decryptString($data['preview_token']), true, flags: JSON_THROW_ON_ERROR);
        } catch (\Throwable) {
            throw ValidationException::withMessages(['preview_token' => 'This reset review is invalid. Open a fresh review.']);
        }
        if (($review['actor_id'] ?? null) !== $actor->id || ($review['expires_at'] ?? 0) < now()->timestamp || ! Str::isUuid($review['request_key'] ?? '')) {
            throw ValidationException::withMessages(['preview_token' => 'This reset review expired or belongs to another administrator. Open a fresh review.']);
        }
        try {
            return Cache::lock('ccs-fines-ledger', 120)->block(5, fn () => DB::transaction(function () use ($actor, $data, $review) {
                $semesterKey = Str::lower(Str::squish($data['semester']));
                $existing = FineReset::where('request_key', $review['request_key'])->first();
                if ($existing) {
                    if ($existing->created_by !== $actor->id || $existing->academic_year !== $data['academic_year'] || $existing->semester_key !== $semesterKey || $existing->unpaid_handling !== $data['unpaid_handling']) {
                        throw ValidationException::withMessages(['preview_token' => 'This review has already been used for another reset.']);
                    }

                    return $existing;
                }
                if (FineReset::where('academic_year', $data['academic_year'])->where('semester_key', $semesterKey)->exists()) {
                    throw ValidationException::withMessages(['semester' => 'This semester has already been reset. Previous records were not changed.']);
                }
                $rows = $this->rows(true);
                if (! hash_equals($review['fingerprint'] ?? '', $this->fingerprint($rows))) {
                    throw ValidationException::withMessages(['preview_token' => 'Fine records changed after your review. Open a fresh review before resetting.']);
                }
                $archiving = $data['unpaid_handling'] === 'carry_unpaid' ? $rows->where('status', '!=', 'unpaid') : $rows;
                if ($archiving->isEmpty()) {
                    throw ValidationException::withMessages(['unpaid_handling' => 'There are no fines to archive with this option. No reset was performed.']);
                }
                $totals = $this->totals($archiving);
                $reset = FineReset::create([
                    'request_key' => $review['request_key'], 'academic_year' => $data['academic_year'],
                    'semester' => Str::squish($data['semester']), 'semester_key' => $semesterKey,
                    'unpaid_handling' => $data['unpaid_handling'], 'reason' => $data['reason'], 'created_by' => $actor->id,
                    'fines_count' => $totals['count'], 'amount_total' => $totals['amount_total'], 'unpaid_total' => $totals['unpaid_total'], 'closed_at' => now(),
                ]);
                foreach ($archiving->pluck('id')->chunk(500) as $ids) {
                    // Payment status, amount, reference and original dates remain intact.
                    Fine::whereIn('id', $ids)->whereNull('fine_reset_id')->update(['fine_reset_id' => $reset->id]);
                }
                foreach ($archiving->chunk(500) as $chunk) {
                    DB::table('audit_logs')->insert($chunk->map(fn (Fine $fine) => [
                        'actor_id' => $actor->id, 'action' => 'fine.archived', 'subject_type' => 'fine', 'subject_id' => $fine->id,
                        'metadata' => json_encode(['student_id' => $fine->student_id, 'actor_role' => $actor->role,
                            'before' => ['fine_reset_id' => null], 'after' => ['fine_reset_id' => $reset->id],
                            'academic_year' => $reset->academic_year, 'semester' => $reset->semester]),
                        'created_at' => now(),
                    ])->all());
                }
                DB::table('audit_logs')->insert(['actor_id' => $actor->id, 'action' => 'fines.semester_reset', 'subject_type' => 'fine_reset', 'subject_id' => $reset->id, 'metadata' => json_encode(['academic_year' => $reset->academic_year, 'semester' => $reset->semester, 'unpaid_handling' => $reset->unpaid_handling, 'count' => $totals['count'], 'amount_total' => $totals['amount_total'], 'unpaid_total' => $totals['unpaid_total']]), 'created_at' => now()]);

                return $reset;
            }));
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages(['preview_token' => 'Fine records are being updated. Try again after the current operation finishes.']);
        }
    }

    private function authorize(User $actor): void
    {
        abort_unless($actor->active && $actor->role === 'admin', 403);
    }

    private function rows(bool $lock = false): Collection
    {
        return Fine::whereNull('fine_reset_id')->orderBy('id')->when($lock, fn ($query) => $query->lockForUpdate())->get();
    }

    private function fingerprint(Collection $rows): string
    {
        return hash('sha256', $rows->map(fn (Fine $fine) => $fine->getAttributes())->toJson());
    }

    private function totals(Collection $rows): array
    {
        $total = 0;
        $unpaid = 0;
        foreach ($rows as $fine) {
            [$whole, $fraction] = explode('.', $fine->amount);
            $cents = ((int) $whole * 100) + (int) $fraction;
            $total += $cents;
            if ($fine->status === 'unpaid') {
                $unpaid += $cents;
            }
        }
        $money = fn (int $cents) => intdiv($cents, 100).'.'.str_pad((string) ($cents % 100), 2, '0', STR_PAD_LEFT);

        return ['count' => $rows->count(), 'unpaid_count' => $rows->where('status', 'unpaid')->count(), 'amount_total' => $money($total), 'unpaid_total' => $money($unpaid)];
    }
}
