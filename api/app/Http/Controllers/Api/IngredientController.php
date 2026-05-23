<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\Ingredient;

class IngredientController
{
    /**
     * Display a listing of the resource.
     */
    public function index() {}

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'dish_id'   => 'required|uuid|exists:dishes,id',
            'name'      => 'required|string',
            'removable' => 'sometimes|boolean',
        ]);
        return response()->json(Ingredient::create($data), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id) {}

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Ingredient $ingredient)
    {
        $data = $request->validate([
            'name'      => 'sometimes|string',
            'removable' => 'sometimes|boolean',
        ]);
        $ingredient->update($data);
        return response()->json($ingredient);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Ingredient $ingredient)
    {
        $ingredient->delete();
        return response()->json(null, 204);
    }
}
