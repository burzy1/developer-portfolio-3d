<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('technologies', function (Blueprint $table) {

            $table->id();
            $table->foreignId('category_id')
                ->constrained('technology_categories')
                ->restrictOnDelete();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->text('description');
            $table->string('icon', 100);
            $table->string('color', 30);
            $table->string('status', 30)
                ->default('learning');
            $table->boolean('featured')
                ->default(false);
            $table->boolean('is_active')
                ->default(false);
            $table->unsignedInteger('sort_order')
                ->default(0);
            $table->timestamps();
            $table->index([
                'category_id',
                'is_active',
                'sort_order',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('technologies');
    }
};