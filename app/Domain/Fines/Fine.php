<?php

namespace App\Domain\Fines;

use App\Domain\Academics\Student;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Fine extends Model
{
    public const STATUSES = ['unpaid', 'paid', 'waived'];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'issued_on' => 'date:Y-m-d', 'settled_on' => 'date:Y-m-d'];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
