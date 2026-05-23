<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\Dish;

class DishController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return response()->json(
            Dish::whereHas('category', fn($q) => $q->where('restaurant_id', $request->restaurant_id))
                ->with('ingredients')
                ->get()
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'category_id'   => 'required|uuid|exists:categories,id',
            'name'          => 'required|string',
            'description'   => 'nullable|string',
            'price'         => 'required|numeric|min:0',
            'available'     => 'sometimes|boolean',
            'prep_time_min' => 'sometimes|integer|min:1',
        ]);
        return response()->json(Dish::create($data), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Dish $dish)
    {
        return response()->json($dish->load('ingredients'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Dish $dish)
    {
        $data = $request->validate([
            'name'          => 'sometimes|string',
            'description'   => 'nullable|string',
            'price'         => 'sometimes|numeric|min:0',
            'available'     => 'sometimes|boolean',
            'prep_time_min' => 'sometimes|integer|min:1',
            'category_id'   => 'sometimes|uuid|exists:categories,id',
        ]);
        $dish->update($data);
        return response()->json($dish->load('ingredients'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Dish $dish)
    {
        $dish->delete();
        return response()->json(null, 204);
    }
}
