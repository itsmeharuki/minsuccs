<?php

namespace App\Infrastructure\Content\Database;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class EditorialRecord extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['published_at' => 'datetime', 'expires_at' => 'datetime', 'starts_at' => 'datetime', 'ends_at' => 'datetime'];
    }

    public function scopeVisibleTo(Builder $query, string $audience): void
    {
        $query->where('status', 'published')->whereNotNull('published_at')->where('published_at', '<=', now())->whereIn('audience', $audience === 'students' ? ['public', 'students', 'both'] : ['public', 'both'])->where(fn (Builder $q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()));
    }
}
