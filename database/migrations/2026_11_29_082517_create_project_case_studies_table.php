<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_case_studies', function (Blueprint $table) {

            $table->id();
            $table->foreignId('project_id')
                ->unique()
                ->constrained('projects')
                ->cascadeOnDelete();
            $table->longText('overview');
            $table->longText('problem_statement')->nullable();
            $table->longText('proposed_solution')->nullable();
            $table->string('project_type')->nullable();
            $table->string('role')->nullable();
            $table->json('features')->nullable();
            $table->json('architecture')->nullable();
            $table->json('database_entities')->nullable();
            $table->json('design_patterns')->nullable();
            $table->json('challenges')->nullable();
            $table->json('security_practices')->nullable();
            $table->json('learning_outcomes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_case_studies');
    }
};