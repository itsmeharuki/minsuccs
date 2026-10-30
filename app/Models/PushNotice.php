<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PushNotice extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['scheduled_at' => 'datetime', 'expanded_at' => 'datetime', 'cancelled_at' => 'datetime'];
    }
}
