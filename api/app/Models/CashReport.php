<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class CashReport extends Model
{
    use HasUuids;
    protected $fillable = [
        'restaurant_id',
        'user_id',
        'date',
        'cash_total',
        'transfer_total',
        'card_total',
        'grand_total',
        'generated_at'
    ];
    protected $casts = ['generated_at' => 'datetime'];

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class);
    }
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
