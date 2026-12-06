<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {

            $table->id();
            $table->foreignId('category_id')
                ->constrained('project_categories')
                ->restrictOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->string('image')->nullable();
            $table->string('github_url', 2048)->nullable();
            $table->string('live_url', 2048)->nullable();
            $table->string('development_status', 30)
                ->default('planned');
            $table->string('publication_status', 30)
                ->default('draft');
            $table->boolean('featured')->default(false);
            $table->json('additional_technologies')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index([
                'publication_status',
                'featured',
                'sort_order',
            ]);

            $table->index([
                'category_id',
                'development_status',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};