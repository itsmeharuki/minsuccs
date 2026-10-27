<?php

namespace App\Http\Requests;

use App\Domain\Fines\Fine;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveFineRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin' && $this->user()->active;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['student_number' => trim((string) $this->input('student_number'))]);
    }

    public function rules(): array
    {
        return [
            'student_number' => ['required', 'string', 'max:64', Rule::exists('students', 'student_number')],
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
        return ['student_number.exists' => 'No student has this student number. Check the number and try again.'];
    }
}
