<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('table_session_id')->constrained('table_sessions')->cascadeOnDelete();
            $table->foreignUuid('diner_id')->nullable()->constrained('diners')->nullOnDelete();
            $table->foreignUuid('waiter_id')->constrained('users')->cascadeOnDelete();
            $table->enum('status', ['pending', 'preparing', 'ready', 'delivered'])->default('pending');
            $table->integer('estimated_time_min')->nullable();
            $table->timestamp('ready_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
