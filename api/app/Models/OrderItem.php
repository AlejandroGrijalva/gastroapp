<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class OrderItem extends Model
{
    use HasUuids;
    protected $fillable = [
        'order_id',
        'dish_id',
        'quantity',
        'unit_price',
        'modifications',
        'status',
        'rating'
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
    public function dish()
    {
        return $this->belongsTo(Dish::class);
    }

    protected static function booted()
    {
        static::updated(function ($item) {
            if ($item->isDirty('rating') && $item->rating) {
                $dish = $item->dish;
                $total = $dish->total_ratings + 1;
                $avg = (($dish->avg_rating * $dish->total_ratings) + $item->rating) / $total;
                $dish->update([
                    'avg_rating' => round($avg, 2),
                    'total_ratings' => $total
                ]);
            }
        });
    }
}
