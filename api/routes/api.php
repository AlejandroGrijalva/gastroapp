<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\RestaurantController;
use App\Http\Controllers\Api\RestaurantTableController;
use App\Http\Controllers\Api\TableSessionController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DishController;
use App\Http\Controllers\Api\IngredientController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\OrderItemController;
use App\Http\Controllers\Api\DinerController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\CashReportController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\AuthController;

/*
|--------------------------------------------------------------------------
| GastroApp API Routes
|--------------------------------------------------------------------------
*/

// ── Public Routes ─────────────────────────────────────────────────────────────
Route::post("/login", [AuthController::class, "login"]);
Route::post("/register", [AuthController::class, "register"]);
Route::get('tables/qr/{token}', [RestaurantTableController::class, 'showByQr']);
Route::get('sessions/{session}', [TableSessionController::class, 'show']);
Route::get('payments/session/{sessionId}', [PaymentController::class, 'bySession']);

// ── Protected Routes ──────────────────────────────────────────────────────────
Route::middleware('jwt')->group(function () {
    Route::get('/user', [AuthController::class, 'getUser']);
    Route::put('/user', [AuthController::class, 'updateUser']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Restaurants
    Route::apiResource('restaurants', RestaurantController::class);

    // Users (Staff)
    Route::apiResource('users', UserController::class);

    // Tables
    Route::apiResource('tables', RestaurantTableController::class)
        ->parameters(['tables' => 'restaurantTable']);

    // Sessions
    Route::post('sessions/open',          [TableSessionController::class, 'open']);
    Route::post('sessions/{tableSession}/close', [TableSessionController::class, 'close']);
    Route::apiResource('sessions', TableSessionController::class)
        ->parameters(['sessions' => 'tableSession'])
        ->only(['index', 'update', 'destroy']); // show is public

    // Categories
    Route::apiResource('categories', CategoryController::class)->except(['show']);

    // Dishes
    Route::apiResource('dishes', DishController::class);

    // Ingredients
    Route::apiResource('ingredients', IngredientController::class);

    // Orders
    Route::get('orders/pending',               [OrderController::class, 'pendingByRestaurant']);
    Route::patch('orders/{order}/status',      [OrderController::class, 'updateStatus']);
    Route::apiResource('orders', OrderController::class)
        ->only(['store', 'show', 'destroy']);

    // Diners
    Route::apiResource('diners', DinerController::class)->except(['index', 'update']);

    // Payments
    Route::apiResource('payments', PaymentController::class)
        ->only(['store', 'show', 'destroy']); // bySession is public

    // Cash Reports
    Route::post('cash-reports/generate',      [CashReportController::class, 'generate']);
    Route::apiResource('cash-reports', CashReportController::class)
        ->parameters(['cash-reports' => 'cashReport'])
        ->only(['index', 'show', 'destroy']);
});
