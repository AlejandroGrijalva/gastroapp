<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Restaurant extends Model
{
    use HasUuids;
    protected $fillable = ['name', 'domain', 'logo_url', 'phone', 'address'];

    public function users()
    {
        return $this->hasMany(User::class);
    }
    public function tables()
    {
        return $this->hasMany(RestaurantTable::class);
    }
    public function categories()
    {
        return $this->hasMany(Category::class);
    }
    public function cashReports()
    {
        return $this->hasMany(CashReport::class);
    }
}
