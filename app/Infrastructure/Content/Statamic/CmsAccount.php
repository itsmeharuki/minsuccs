<?php

namespace App\Infrastructure\Content\Statamic;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/** Only CMS identities are visible to Statamic; application users stay in Laravel. */
class CmsAccount extends User
{
    protected $table = 'users';

    protected static function booted(): void
    {
        static::addGlobalScope('cms_admin', fn (Builder $query) => $query->where('role', 'admin'));
    }
}
