<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Category extends Model
{
    use HasUuids;
    protected $fillable = ['restaurant_id', 'name', 'sort_order'];

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class);
    }
    public function dishes()
    {
        return $this->hasMany(Dish::class);
    }
}
