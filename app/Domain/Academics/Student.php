<?php

namespace App\Domain\Academics;

use App\Models\User;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Student extends Model
{
    protected $guarded = ['id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function academicProgram(): BelongsTo
    {
        return $this->belongsTo(AcademicProgram::class, 'program_id');
    }

    /** Keep the existing profile DTO while persisting only the catalog key. */
    protected function program(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->academicProgram?->name,
            set: function (?string $name): array {
                $this->unsetRelation('academicProgram');

                return ['program_id' => $name === null ? null : AcademicProgram::firstOrCreate(['name' => $name])->id];
            },
        );
    }
}
