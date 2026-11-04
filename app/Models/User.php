<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'avatar'])]
#[Hidden(['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes'])]
class User extends Authenticatable
{
    protected $attributes = ['approval_status' => 'approved'];

    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'active' => 'boolean',
            'preferences' => 'json',
            'last_login' => 'datetime',
            'two_factor_confirmed_at' => 'datetime',
            'reviewed_at' => 'datetime',
        ];
    }

    public function homePath(): string
    {
        return match ($this->role) {
            'super_admin' => '/super-admin/dashboard',
            'admin' => '/cp',
            'society_treasurer', 'homeroom_treasurer' => '/fines',
            default => '/student/dashboard',
        };
    }

    public function isAdministrator(): bool
    {
        return (bool) $this->active && in_array($this->role, ['admin', 'super_admin'], true);
    }

    public function isSuperAdministrator(): bool
    {
        return (bool) $this->active && $this->role === 'super_admin';
    }

    public function finesRoleLabel(): string
    {
        return $this->role === 'homeroom_treasurer' ? 'Homeroom treasurer' : 'Society treasurer';
    }

    public function canManageFines(): bool
    {
        return (bool) $this->active && in_array($this->role, ['admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'], true);
    }

    public function canSignIn(): bool
    {
        return (bool) $this->active && ($this->canManageFines() || ($this->role === 'student' && $this->approval_status === 'approved'));
    }
}
