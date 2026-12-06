<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('portfolio_content', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 32);
            $table->string('key', 191);
            $table->json('data');
            $table->boolean('is_active')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->softDeletes();
            $table->unique(['kind', 'key']);
            $table->index(['kind', 'is_active', 'sort_order']);
        });
        Schema::create('portfolio_content_project', function (Blueprint $table) {
            $table->foreignId('portfolio_content_id')->constrained('portfolio_content')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('sort_order')->default(0);
            $table->primary(['portfolio_content_id', 'project_id']);
        });
        Schema::create('contact_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('inquiry_type', 20);
            $table->string('name', 100);
            $table->string('email');
            $table->string('company', 100)->nullable();
            $table->string('phone', 25)->nullable();
            $table->string('service', 191)->nullable();
            $table->string('budget', 100)->nullable();
            $table->string('timeline', 100)->nullable();
            $table->string('subject', 150);
            $table->text('message');
            $table->timestamp('consented_at');
            $table->string('status', 20)->default('new')->index();
            $table->timestamps();
        });
        Schema::create('portfolio_media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('path')->unique();
            $table->string('original_name');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size');
            $table->boolean('is_public')->default(false);
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }
    public function down(): void
    {
        Schema::dropIfExists('portfolio_media');
        Schema::dropIfExists('contact_inquiries');
        Schema::dropIfExists('portfolio_content_project');
        Schema::dropIfExists('portfolio_content');
    }
};
