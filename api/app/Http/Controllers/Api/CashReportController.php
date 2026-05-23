<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\CashReport;
use App\Models\Payment;

class CashReportController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return response()->json(
            CashReport::where('restaurant_id', $request->restaurant_id)
                ->orderByDesc('date')
                ->get()
        );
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
    public function show(CashReport $cashReport)
    {
        return response()->json($cashReport->load('user'));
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
    public function generate(Request $request)
    {
        $data = $request->validate([
            'restaurant_id' => 'required|uuid|exists:restaurants,id',
            'user_id'       => 'required|uuid|exists:users,id',
            'date'          => 'required|date',
        ]);

        $payments = Payment::whereHas(
            'tableSession.table',
            fn($q) =>
            $q->where('restaurant_id', $data['restaurant_id'])
        )
            ->whereDate('paid_at', $data['date'])
            ->get();

        $report = CashReport::create([
            'restaurant_id'   => $data['restaurant_id'],
            'user_id'         => $data['user_id'],
            'date'            => $data['date'],
            'cash_total'      => $payments->where('method', 'cash')->sum('amount'),
            'transfer_total'  => $payments->where('method', 'transfer')->sum('amount'),
            'card_total'      => $payments->where('method', 'card')->sum('amount'),
            'grand_total'     => $payments->sum('amount'),
        ]);

        return response()->json($report, 201);
    }
}
