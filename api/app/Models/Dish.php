<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Dish extends Model
{
    use HasUuids;
    protected $fillable = [
        'category_id',
        'name',
        'description',
        'price',
        'available',
        'prep_time_min',
        'avg_rating',
        'total_ratings'
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
    public function ingredients()
    {
        return $this->hasMany(Ingredient::class);
    }
    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
