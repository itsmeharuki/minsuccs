<?php

namespace App\Services\Fines;

use App\Domain\Fines\Fine;
use App\Domain\Fines\FineAccess;
use App\Models\User;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class SaveFine
{
    public function execute(User $actor, array $data, ?Fine $fine = null): Fine
    {
        abort_unless($actor->canManageFines(), 403);

        try {
            return Cache::lock('ccs-fines-ledger', 120)->block(5, fn () => DB::transaction(function () use ($actor, $data, $fine) {
                $creating = ! $fine;
                if ($fine) {
                    $fine = app(FineAccess::class)->fines($actor)->lockForUpdate()->findOrFail($fine->id);
                    if ($fine->fine_reset_id !== null) {
                        throw ValidationException::withMessages(['fine' => 'Previous semester fines are read-only. Record a new current fine if needed.']);
                    }
                }
                $fine ??= new Fine;
                $fields = ['student_id', 'violation', 'amount', 'issued_on', 'status', 'settled_on', 'reference', 'notes'];
                $previous = $creating ? null : $fine->only($fields);
                $student = app(FineAccess::class)->students($actor)->where('student_number', $data['student_number'])->firstOrFail();
                $status = $data['status'] ?? 'unpaid';
                $settled = $status !== 'unpaid';
                $fine->fill([
                    'student_id' => $student->id,
                    'violation' => strip_tags($data['violation']),
                    'amount' => $data['amount'],
                    'issued_on' => $data['issued_on'],
                    'status' => $status,
                    // Settlement details only apply to paid or waived fines.
                    'settled_on' => $settled ? ($data['settled_on'] ?? now()->toDateString()) : null,
                    'reference' => $settled ? ($data['reference'] ?? null) : null,
                    'notes' => isset($data['notes']) ? strip_tags($data['notes']) : null,
                    'updated_by' => $actor->id,
                ]);
                $before = $creating ? null : $fine->getOriginal('status');
                $fine->save();
                DB::table('audit_logs')->insert(['actor_id' => $actor->id, 'action' => $creating ? 'fine.created' : 'fine.updated', 'subject_type' => 'fine', 'subject_id' => $fine->id, 'metadata' => json_encode(['student_id' => $student->id, 'amount' => $fine->amount, 'status' => $status, 'previous_status' => $before, 'actor_role' => $actor->role, 'before' => $previous, 'after' => $fine->only($fields)]), 'created_at' => now()]);

                return $fine;
            }));
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages(['fine' => 'Fine records are being updated. Please try again.']);
        }
    }
}
