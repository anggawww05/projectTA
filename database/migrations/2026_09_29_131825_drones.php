<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('drones', function (Blueprint $table) {
            $table->id();
            $table->string('drone_id')->nullable()->index();
            $table->string('name');
            $table->string('brand')->nullable();
            $table->decimal('price', 15, 2)->nullable();
            $table->text('description')->nullable();
            $table->text('in_the_box')->nullable();
            $table->integer('battery_count')->nullable();
            $table->decimal('weight', 10, 2)->nullable();
            $table->decimal('flight_time', 8, 2)->nullable();
            $table->string('sensor_size')->nullable();
            $table->string('photo_resolution')->nullable();
            $table->string('video_resolution')->nullable();
            $table->string('video_length_pixel')->nullable();
            $table->string('video_width_pixel')->nullable();
            $table->string('fps')->nullable();
            $table->decimal('max_wind_resistance', 8, 2)->nullable();
            $table->decimal('max_speed', 8, 2)->nullable();
            $table->boolean('propeller_guard')->nullable();
            $table->boolean('goggle_support')->nullable();
            $table->boolean('manual_mode')->nullable();
            $table->boolean('log_profile')->nullable();
            $table->boolean('active_track')->nullable();
            $table->boolean('gesture_control')->nullable();
            $table->boolean('quick_shot')->nullable();
            $table->boolean('hyperlapse')->nullable();
            $table->boolean('low_light')->nullable();
            $table->unsignedSmallInteger('release_year')->nullable();
            $table->string('volume_dimension')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('drones');
    }
};
