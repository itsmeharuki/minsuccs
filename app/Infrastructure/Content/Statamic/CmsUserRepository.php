<?php

namespace App\Infrastructure\Content\Statamic;

use App\Models\User as ApplicationUser;
use Statamic\Auth\Eloquent\UserRepository;
use Statamic\Contracts\Auth\User;

class CmsUserRepository extends UserRepository
{
    public function fromUser($user): ?User
    {
        $model = $user instanceof User ? $user->model() : $user;
        if (! $model instanceof ApplicationUser || $model->role !== 'admin') {
            return null;
        }

        return parent::fromUser($user);
    }
}
