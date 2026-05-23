<?php

namespace App\Http\Controllers\Api;

use App\Models\Order;
use App\Models\Diner;
use Illuminate\Http\Request;

class OrderController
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
            'table_session_id'       => 'required|uuid|exists:table_sessions,id',
            'waiter_id'              => 'required|uuid|exists:users,id',
            'diner_id'               => 'nullable|uuid|exists:diners,id',
            'estimated_time_min'     => 'sometimes|integer|min:1',
            'items'                  => 'required|array|min:1',
            'items.*.dish_id'        => 'required|uuid|exists:dishes,id',
            'items.*.quantity'       => 'required|integer|min:1',
            'items.*.unit_price'     => 'required|numeric|min:0',
            'items.*.modifications'  => 'nullable|string',
        ]);

        $order = Order::create([
            'table_session_id'   => $data['table_session_id'],
            'waiter_id'          => $data['waiter_id'],
            'diner_id'           => $data['diner_id'] ?? null,
            'estimated_time_min' => $data['estimated_time_min'] ?? null,
        ]);

        foreach ($data['items'] as $item) {
            $order->items()->create($item);
        }

        // Update diner subtotal
        if ($order->diner_id) {
            $diner = Diner::find($order->diner_id);
            $diner->update([
                'subtotal' => $diner->orders()
                    ->with('items')
                    ->get()
                    ->flatMap->items
                    ->sum(fn($i) => $i->unit_price * $i->quantity)
            ]);
        }

        return response()->json($order->load('items.dish'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Order $order)
    {
        return response()->json($order->load(['items.dish', 'waiter', 'diner']));
    }


    public function updateStatus(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => 'required|in:pending,preparing,ready,delivered',
        ]);

        if ($data['status'] === 'ready') {
            $order->update(['status' => $data['status'], 'ready_at' => now()]);
        } else {
            $order->update(['status' => $data['status']]);
        }

        return response()->json($order->load('items.dish'));
    }

    public function pendingByRestaurant(Request $request)
    {
        return response()->json(
            Order::whereHas(
                'tableSession.table',
                fn($q) =>
                $q->where('restaurant_id', $request->restaurant_id)
            )
                ->whereIn('status', ['pending', 'preparing'])
                ->with(['items.dish', 'tableSession.table'])
                ->orderBy('created_at')
                ->get()
        );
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
    public function destroy(string $id)
    {
        //
    }
}
