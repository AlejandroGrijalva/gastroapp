<?php

namespace App\Http\Controllers\Api;

use App\Models\Payment;
use App\Models\Diner;
use Illuminate\Http\Request;

class PaymentController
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
            'diner_id'         => 'nullable|uuid|exists:diners,id',
            'amount'           => 'required|numeric|min:0',
            'method'           => 'required|in:cash,transfer,card',
            'reference'        => 'nullable|string',
        ]);

        $payment = Payment::create($data);

        if ($data['diner_id']) {
            $diner = Diner::find($data['diner_id']);
            $diner->update(['subtotal' => $diner->payments()->sum('amount')]);
        }

        return response()->json($payment, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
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
    public function bySession(string $sessionId)
    {
        return response()->json(
            Payment::where('table_session_id', $sessionId)
                ->with('diner')
                ->get()
        );
    }
}
