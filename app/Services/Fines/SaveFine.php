<?php

namespace App\Services\Fines;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class SaveFine
{
    public function execute(User $actor, array $data, ?Fine $fine = null): Fine
    {
        abort_unless($actor->role === 'admin' && $actor->active, 403);

        return DB::transaction(function () use ($actor, $data, $fine) {
            $creating = ! $fine;
            $fine ??= new Fine;
            $student = Student::where('student_number', $data['student_number'])->firstOrFail();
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
            DB::table('audit_logs')->insert(['actor_id' => $actor->id, 'action' => $creating ? 'fine.created' : 'fine.updated', 'subject_type' => 'fine', 'subject_id' => $fine->id, 'metadata' => json_encode(['student_id' => $student->id, 'amount' => $fine->amount, 'status' => $status, 'previous_status' => $before]), 'created_at' => now()]);

            return $fine;
        });
    }
}
