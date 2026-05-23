<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Diner extends Model
{
    use HasUuids;
    protected $fillable = ['table_session_id', 'name', 'subtotal'];

    public function tableSession()
    {
        return $this->belongsTo(TableSession::class);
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
