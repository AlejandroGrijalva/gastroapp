<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Support\Str;

class RestaurantTable extends Model
{
    use HasUuids;
    protected $table = 'restaurant_tables';
    protected $fillable = ['restaurant_id', 'number', 'capacity', 'qr_token', 'status'];

    protected static function booted()
    {
        static::creating(fn($t) => $t->qr_token = Str::random(32));
    }

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class);
    }
    public function sessions()
    {
        return $this->hasMany(TableSession::class, 'table_id');
    }
    public function activeSession()
    {
        return $this->hasOne(TableSession::class, 'table_id')->where('status', 'open');
    }
}
