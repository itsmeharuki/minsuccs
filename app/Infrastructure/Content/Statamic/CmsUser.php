<?php

namespace App\Infrastructure\Content\Statamic;

use Statamic\Auth\Eloquent\User;

/** CP permissions are derived from the existing application role, never a second identity store. */
class CmsUser extends User
{
    public function isSuper(): bool
    {
        return $this->model()?->isSuperAdministrator() ?? false;
    }

    public function hasPermission($permission): bool
    {
        if ($this->isSuper()) {
            return true;
        }
        if (! $this->model()?->isAdministrator()) {
            return false;
        }
        if (in_array($permission, ['access cp', 'access college_overview utility', 'access student_directory utility', 'access student_approvals utility', 'access student_fines utility', 'access account_security utility'], true)) {
            return true;
        }
        foreach (config('ccs_content.kinds') as $collection) {
            foreach (['view', 'edit', 'create', 'delete', 'publish', 'edit other authors', 'delete other authors', 'publish other authors'] as $action) {
                if ($permission === "$action $collection entries") {
                    return true;
                }
            }
        }

        return false;
    }
}
