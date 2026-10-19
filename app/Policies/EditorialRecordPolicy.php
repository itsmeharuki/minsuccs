<?php

namespace App\Policies;

use App\Infrastructure\Content\Database\EditorialRecord;
use App\Models\User;

class EditorialRecordPolicy
{
    public function create(User $user): bool
    {
        return $user->active && $user->role === 'admin';
    }

    public function update(User $user, EditorialRecord $record): bool
    {
        return $this->create($user);
    }
}
