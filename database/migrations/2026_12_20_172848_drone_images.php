<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('drone_images', function (Blueprint $table) {
            $table->id();
            $table->string('image_id')->nullable()->index();
            $table->string('drone_id')->index();
            $table->text('image_url');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('drone_images');
    }
};
