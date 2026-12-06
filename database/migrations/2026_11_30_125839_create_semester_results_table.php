<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('semester_results', function (Blueprint $table) {

            $table->id();
            $table->foreignId('education_id')
                ->constrained('educations')
                ->cascadeOnDelete();
            $table->unsignedSmallInteger('semester');
            $table->decimal('gpa', 4, 2)->nullable();
            $table->decimal('cgpa', 4, 2)->nullable();
            $table->string('status', 30)
                ->default('upcoming');
            $table->boolean('is_active')->default(false);
            $table->timestamps();
            $table->unique([
                'education_id',
                'semester',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('semester_results');
    }
};