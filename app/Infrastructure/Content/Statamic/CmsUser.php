<?php

namespace App\Infrastructure\Content\Statamic;

use Statamic\Auth\Eloquent\User;

/** CP permissions are derived from the existing application role, never a second identity store. */
class CmsUser extends User
{
    public function isSuper(): bool
    {
        return $this->model()?->role === 'admin' && (bool) $this->model()?->active;
    }

    public function hasPermission($permission): bool
    {
        return $this->isSuper();
    }
}
