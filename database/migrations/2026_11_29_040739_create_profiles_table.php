<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $table) {

            $table->id();

            $table->foreignId('user_id')
                ->unique()
                ->constrained('users')
                ->cascadeOnDelete();

            /* PERSONAL INFORMATION */

            $table->string('name', 100);
            $table->string('headline', 255);
            $table->text('introduction')->nullable();
            $table->longText('biography')->nullable();
            $table->string('location', 150)->nullable();

            /* PROFESSIONAL IMAGES */

            $table->string('avatar')->nullable();
            $table->string('about_image')->nullable();

            /* CONTACT INFORMATION */

            $table->string('email')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('phone_display', 40)->nullable();
            $table->string('whatsapp', 30)->nullable();

            /* PUBLIC VISIBILITY */

            $table->boolean('is_public')
                ->default(false);
            $table->boolean('show_email')
                ->default(true);
            $table->boolean('show_phone')
                ->default(true);
            $table->boolean('show_whatsapp')
                ->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('profiles');
    }
};