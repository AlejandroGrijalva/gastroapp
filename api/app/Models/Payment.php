<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Payment extends Model
{
    use HasUuids;
    protected $fillable = ['table_session_id', 'diner_id', 'amount', 'method', 'reference', 'paid_at'];
    protected $casts = ['paid_at' => 'datetime'];

    public function tableSession()
    {
        return $this->belongsTo(TableSession::class);
    }
    public function diner()
    {
        return $this->belongsTo(Diner::class);
    }
}
