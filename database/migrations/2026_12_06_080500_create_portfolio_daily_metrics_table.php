<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('portfolio_daily_metrics', function (Blueprint $table) {
            $table->date('day');
            $table->string('metric', 32);
            $table->string('dimension', 150)->default('all');
            $table->unsignedBigInteger('total')->default(0);
            $table->primary(['day','metric','dimension']);
        });
    }
    public function down(): void { Schema::dropIfExists('portfolio_daily_metrics'); }
};
