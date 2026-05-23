<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\Diner;

class DinerController
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'table_session_id' => 'required|uuid|exists:table_sessions,id',
            'name'             => 'required|string',
        ]);
        return response()->json(Diner::create($data), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Diner $diner)
    {
        return response()->json($diner->load(['orders.items.dish', 'payments']));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Diner $diner)
    {
        $diner->delete();
        return response()->json(null, 204);
    }
}
