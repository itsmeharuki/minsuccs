<?php

namespace App\Infrastructure\Content\Statamic;

use Statamic\Auth\Eloquent\User;

/** Core's single CMS administrator is distinct from Laravel's super_admin. */
class CmsUser extends User
{
    public function isSuper(): bool
    {
        return (bool) $this->model()?->active && $this->model()?->role === 'admin';
    }

    public function hasPermission($permission): bool
    {
        return $this->isSuper();
    }
}
