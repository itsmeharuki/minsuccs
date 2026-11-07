<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudentProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'student' && $this->user()->canSignIn();
    }

    protected function prepareForValidation(): void
    {
        foreach (['first_name', 'middle_name', 'last_name', 'section'] as $field) {
            if (is_string($this->input($field))) {
                $this->merge([$field => trim($this->input($field))]);
            }
        }
    }

    public function rules(): array
    {
        $name = ['required', 'string', 'max:80', "regex:/\A[\p{L}\p{M} .'-]+\z/u"];

        return [
            'first_name' => $name,
            'middle_name' => ['nullable', 'string', 'max:80', "regex:/\A[\p{L}\p{M} .'-]+\z/u"],
            'last_name' => $name,
            'email' => ['prohibited'], 'student_number' => ['prohibited'],
            'program' => ['prohibited'], 'program_id' => ['prohibited'],
            'year_level' => ['sometimes', 'required', 'integer', 'between:1,4'],
            'section' => ['sometimes', 'required', 'string', 'max:30', "regex:/\A[\p{L}\p{N} ._-]+\z/u"],
            'role' => ['prohibited'], 'active' => ['prohibited'],
            'user_id' => ['prohibited'], 'student_id' => ['prohibited'],
        ];
    }
}
