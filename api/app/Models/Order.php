<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Order extends Model
{
    use HasUuids;
    protected $fillable = [
        'table_session_id',
        'diner_id',
        'waiter_id',
        'status',
        'estimated_time_min',
        'ready_at'
    ];
    protected $casts = ['ready_at' => 'datetime'];

    public function tableSession()
    {
        return $this->belongsTo(TableSession::class);
    }
    public function diner()
    {
        return $this->belongsTo(Diner::class);
    }
    public function waiter()
    {
        return $this->belongsTo(User::class, 'waiter_id');
    }
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }
}
