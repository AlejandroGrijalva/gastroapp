<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\TableSession;
use App\Models\RestaurantTable;

class TableSessionController
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }
    public function open(Request $request)
    {
        $data = $request->validate([
            'table_id' => 'required|uuid|exists:restaurant_tables,id',
        ]);

        $table = RestaurantTable::findOrFail($data['table_id']);

        if ($table->activeSession) {
            return response()->json(['message' => 'Table already has an open session'], 409);
        }

        $session = TableSession::create(['table_id' => $data['table_id']]);
        $table->update(['status' => 'occupied']);

        return response()->json($session->load('diners'), 201);
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(TableSession $tableSession)
    {
        return response()->json(
            $tableSession->load(['diners', 'orders.items.dish', 'payments'])
        );
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    public function close(TableSession $tableSession)
    {
        if ($tableSession->status === 'closed') {
            return response()->json(['message' => 'Session already closed'], 409);
        }

        $total = $tableSession->payments()->sum('amount');

        $tableSession->update([
            'status'    => 'closed',
            'closed_at' => now(),
            'total'     => $total,
        ]);

        $tableSession->table?->update(['status' => 'free']);

        return response()->json($tableSession);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
