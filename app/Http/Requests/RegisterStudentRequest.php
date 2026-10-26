<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() === null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['email' => strtolower(trim((string) $this->input('email'))), 'student_number' => strtoupper(trim((string) $this->input('student_number')))]);
    }

    public function rules(): array
    {
        $name = ['required', 'string', 'max:80', "regex:/\A[\p{L}\p{M} .'-]+\z/u"];

        return [
            'student_number' => ['required', 'string', 'min:3', 'max:50', 'regex:/\A[A-Z0-9][A-Z0-9-]+\z/', 'unique:students,student_number'],
            'first_name' => $name, 'last_name' => $name,
            'middle_name' => ['nullable', 'string', 'max:80', "regex:/\A[\p{L}\p{M} .'-]+\z/u"],
            'email' => ['required', 'email:rfc', 'max:255', 'unique:users,email'],
            'year_level' => ['required', 'integer', 'between:1,6'],
            'section' => ['required', 'string', 'max:30', 'regex:/\A[\p{L}\p{N} ._-]+\z/u'],
            'password' => ['required', 'confirmed', Password::min(12)->mixedCase()->numbers()],
            'website' => ['nullable', 'max:0'],
        ];
    }
}
