<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;

class StudentRegistration extends Model
{
    use Prunable;

    public $incrementing = false;

    protected $keyType = 'string';

    protected $guarded = ['id'];

    protected $hidden = ['payload', 'otp_hash', 'email_hash'];

    protected function casts(): array
    {
        return ['payload' => 'encrypted:array', 'otp_expires_at' => 'datetime', 'sent_at' => 'datetime', 'verified_at' => 'datetime'];
    }

    public function prunable()
    {
        return static::whereNull('verified_at')->where('created_at', '<', now()->subDay());
    }
}
