<?php

namespace App\Domain\Fines;

use Illuminate\Database\Eloquent\Model;

class FineReset extends Model
{
    public $timestamps = false;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['closed_at' => 'datetime', 'amount_total' => 'decimal:2', 'unpaid_total' => 'decimal:2'];
    }
}
