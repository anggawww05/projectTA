<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Drone extends Model
{
    protected $fillable = [
        'drone_id',
        'name',
        'brand',
        'price',
        'description',
        'in_the_box',
        'battery_count',
        'weight',
        'flight_time',
        'sensor_size',
        'photo_resolution',
        'video_resolution',
        'video_length_pixel',
        'video_width_pixel',
        'fps',
        'max_wind_resistance',
        'max_speed',
        'propeller_guard',
        'goggle_support',
        'manual_mode',
        'log_profile',
        'active_track',
        'gesture_control',
        'quick_shot',
        'hyperlapse',
        'low_light',
        'release_year',
        'volume_dimension',
    ];

    protected $casts = [
        'price' => 'float',
        'battery_count' => 'integer',
        'weight' => 'float',
        'flight_time' => 'float',
        'max_wind_resistance' => 'float',
        'max_speed' => 'float',
        'propeller_guard' => 'boolean',
        'goggle_support' => 'boolean',
        'manual_mode' => 'boolean',
        'log_profile' => 'boolean',
        'active_track' => 'boolean',
        'gesture_control' => 'boolean',
        'quick_shot' => 'boolean',
        'hyperlapse' => 'boolean',
        'low_light' => 'boolean',
        'release_year' => 'integer',
    ];

    public function images()
    {
        return $this->hasMany(DroneImage::class, 'drone_id', 'drone_id');
    }

    public function dssresults()
    {
        return $this->hasMany(DssResult::class);
    }
}
