<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ResetFinesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) ($this->user()?->active && $this->user()->role === 'admin');
    }

    protected function prepareForValidation(): void
    {
        foreach (['academic_year', 'semester', 'reason'] as $field) {
            if (is_string($this->input($field))) {
                $clean = trim(strip_tags($this->input($field)));
                $this->merge([$field => $field === 'semester' ? Str::squish($clean) : $clean]);
            }
        }
    }

    public function rules(): array
    {
        return [
            'academic_year' => ['required', 'string', 'regex:/^\d{4}-\d{4}$/', function ($attribute, $value, $fail) {
                if (is_string($value) && preg_match('/^(\d{4})-(\d{4})$/', $value, $years) && (int) $years[2] !== (int) $years[1] + 1) {
                    $fail('Use consecutive academic years, for example 2026-2027.');
                }
            }],
            'semester' => ['required', 'string', 'max:60'],
            'reason' => ['required', 'string', 'max:500'],
            'unpaid_handling' => ['required', Rule::in(['archive_all', 'carry_unpaid'])],
            'preview_token' => ['required', 'string', 'max:4096'],
            'confirmation' => ['required', Rule::in(['RESET'])],
            'current_password' => ['required', 'current_password'],
        ];
    }
}
