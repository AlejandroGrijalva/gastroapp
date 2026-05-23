<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\RestaurantTable;

class RestaurantTableController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return response()->json(
            RestaurantTable::where('restaurant_id', $request->restaurant_id)
                ->with('activeSession')
                ->get()
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'restaurant_id' => 'required|uuid|exists:restaurants,id',
            'number'        => 'required|string',
            'capacity'      => 'sometimes|integer|min:1',
        ]);
        return response()->json(RestaurantTable::create($data), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(RestaurantTable $restaurantTable)
    {
        return response()->json($restaurantTable->load('activeSession.diners'));
    }
    /**
     * Display the specified resource.
     */
    public function showByQr(string $token)
    {
        $table = RestaurantTable::where('qr_token', $token)
            ->with(['activeSession.diners', 'activeSession.orders.items.dish'])
            ->firstOrFail();
        return response()->json($table);
    }
    /**
     * Update the specified resource in storage.
     */

    public function update(Request $request, RestaurantTable $restaurantTable)
    {
        $data = $request->validate([
            'number'   => 'sometimes|string',
            'capacity' => 'sometimes|integer|min:1',
            'status'   => 'sometimes|in:free,occupied,waiting_payment',
        ]);
        $restaurantTable->update($data);
        return response()->json($restaurantTable);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(RestaurantTable $restaurantTable)
    {
        $restaurantTable->delete();
        return response()->json(null, 204);
    }
}
