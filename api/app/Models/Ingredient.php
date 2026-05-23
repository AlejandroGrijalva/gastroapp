<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Ingredient extends Model
{
    use HasUuids;
    protected $fillable = ['dish_id', 'name', 'removable'];

    public function dish()
    {
        return $this->belongsTo(Dish::class);
    }
}
