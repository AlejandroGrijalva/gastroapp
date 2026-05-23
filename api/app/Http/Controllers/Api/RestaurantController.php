<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\Restaurant;

class RestaurantController
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(Restaurant::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string',
            'phone'    => 'nullable|string',
            'address'  => 'nullable|string',
            'logo_url' => 'nullable|string',
        ]);
        return response()->json(Restaurant::create($data), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Restaurant $restaurant)
    {
        return response()->json($restaurant->load(['users', 'tables', 'categories']));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Restaurant $restaurant)
    {
        $data = $request->validate([
            'name'     => 'sometimes|string',
            'phone'    => 'nullable|string',
            'address'  => 'nullable|string',
            'logo_url' => 'nullable|string',
        ]);
        $restaurant->update($data);
        return response()->json($restaurant);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Restaurant $restaurant)
    {
        $restaurant->delete();
        return response()->json(null, 204);
    }
}
