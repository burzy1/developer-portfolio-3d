<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('educations', function (Blueprint $table) {

            $table->id();
            $table->string('level', 30);
            $table->string('qualification');
            $table->string('institution');
            $table->string('board')->nullable();
            $table->string('location')->nullable();
            $table->string('field_of_study');

            /* EDUCATION PERIOD */

            $table->unsignedSmallInteger('start_year')
                ->nullable();
            $table->unsignedSmallInteger('end_year')
                ->nullable();

            $table->string('status', 30)
                ->default('planned');

            /* DEGREE PROGRESS */

            $table->unsignedSmallInteger('semester')
                ->nullable();
            $table->unsignedSmallInteger('total_semesters')
                ->nullable();

            /* ACADEMIC RESULT */
            $table->string('result_type', 20)
                ->nullable();
            $table->decimal('result_obtained', 8, 2)
                ->nullable();
            $table->decimal('result_total', 8, 2)
                ->nullable();

            /* ADDITIONAL INFORMATION */

            $table->string('logo')->nullable();
            $table->text('description');
            $table->json('coursework')->nullable();
            $table->json('achievements')->nullable();

            /* PUBLIC VISIBILITY */

            $table->boolean('is_active')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->softDeletes();
            $table->index([
                'is_active',
                'level',
                'sort_order',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('educations');
    }
};