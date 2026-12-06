<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_knowledge_areas', function (Blueprint $table) {

            $table->id();
            $table->string('title');
            $table->text('description');
            $table->string('icon', 100);
            $table->json('subjects');
            $table->boolean('is_active')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_knowledge_areas');
    }
};