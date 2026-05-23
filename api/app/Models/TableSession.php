<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

/**
 * @property-read \App\Models\RestaurantTable|null $table
 */
class TableSession extends Model
{
    use HasUuids;
    protected $fillable = ['table_id', 'opened_at', 'closed_at', 'status', 'total'];
    protected $casts = ['opened_at' => 'datetime', 'closed_at' => 'datetime'];

    public function table()
    {
        return $this->belongsTo(RestaurantTable::class, 'table_id');
    }
    public function diners()
    {
        return $this->hasMany(Diner::class);
    }
    public function orders()
    {
        return $this->hasMany(Order::class);
    }
    public function payments()
    {
        return $this->hasMany(Payment::class);
    }
}
