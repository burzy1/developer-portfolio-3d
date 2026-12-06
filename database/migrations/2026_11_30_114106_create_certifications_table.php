<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certifications', function (Blueprint $table) {

            $table->id();

            $table->foreignId('category_id')
                ->constrained('certification_categories')
                ->restrictOnDelete();

            /* CERTIFICATION INFORMATION */

            $table->string('title');
            $table->string('slug')->unique();
            $table->string('issuer');
            $table->text('description');

            /* CERTIFICATION DATES */

            $table->string('issue_date', 7)->nullable();
            $table->string('expiration_date', 7)->nullable();

            /* CREDENTIAL INFORMATION */

            $table->string('credential_id')->nullable();
            $table->string('credential_url', 2048)->nullable();

            /* CERTIFICATION MEDIA */

            $table->string('image')->nullable();
            $table->string('issuer_logo')->nullable();

            /* CERTIFICATION SKILLS */

            $table->json('skills')->nullable();

            /* PUBLIC VISIBILITY */

            $table->boolean('featured')->default(false);
            $table->boolean('is_active')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->softDeletes();
            $table->index([
                'category_id',
                'is_active',
                'sort_order',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certifications');
    }
};