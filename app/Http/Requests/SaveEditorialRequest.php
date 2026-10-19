<?php

namespace App\Http\Requests;

use App\Policies\EditorialRecordPolicy;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveEditorialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (new EditorialRecordPolicy)->create($this->user());
    }

    public function rules(): array
    {
        $kind = $this->route('kind');
        $record = $this->route('record');

        return ['title' => ['required', 'string', 'max:180'], 'slug' => ['required', 'alpha_dash:ascii', 'max:180', Rule::unique('editorial_records', 'slug')->where('kind', $kind)->ignore($record?->id)], 'summary' => ['required', 'string', 'max:500'], 'body' => ['required', 'string', 'max:30000'], 'audience' => ['required', Rule::in($kind === 'announcements' ? ['public', 'students', 'both'] : ['public'])], 'status' => ['required', Rule::in(['draft', 'published', 'archived'])], 'published_at' => ['nullable', 'date', 'required_if:status,published'], 'expires_at' => ['nullable', 'date', 'after:published_at'], 'starts_at' => ['nullable', 'date'], 'ends_at' => ['nullable', 'date', 'after:starts_at'], 'venue' => ['nullable', 'string', 'max:255']];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($v) {
            if ($this->route('kind') === 'events' && ! $this->input('starts_at')) {
                $v->errors()->add('starts_at', 'An event start time is required.');
            }
        });
    }
}
