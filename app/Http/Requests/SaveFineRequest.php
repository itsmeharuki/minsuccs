<?php

namespace App\Http\Requests;

use App\Domain\Fines\Fine;
use App\Domain\Fines\FineAccess;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveFineRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->canManageFines();
    }

    protected function prepareForValidation(): void
    {
        $number = $this->input('student_number');
        $violation = $this->input('violation');
        $this->merge([
            'student_number' => is_string($number) ? trim($number) : $number,
            'violation' => is_string($violation) ? trim(strip_tags($violation)) : $violation,
        ]);
    }

    public function rules(): array
    {
        return [
            'student_number' => ['required', 'string', 'max:64', Rule::exists('students', 'student_number')->where(fn ($query) => $query->whereIn('id', app(FineAccess::class)->students($this->user())->select('students.id')->toBase()))],
            'violation' => ['required', 'string', 'max:160'],
            'amount' => ['required', 'numeric', 'decimal:0,2', 'min:0.01', 'max:99999999.99'],
            'issued_on' => ['required', 'date', 'before_or_equal:today'],
            'status' => ['required', Rule::in(Fine::STATUSES)],
            'settled_on' => ['nullable', 'date', 'after_or_equal:issued_on', 'before_or_equal:today'],
            'reference' => ['nullable', 'string', 'max:64'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return ['student_number.exists' => $this->user()?->role === 'homeroom_treasurer'
            ? 'Select a student from your assigned year and section.'
            : 'No student has this student number. Check the number and try again.'];
    }
}
