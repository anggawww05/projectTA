<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DroneImage extends Model
{
    protected $table = 'drone_images';

    protected $fillable = [
        'image_id',
        'drone_id',
        'image_url',
    ];

    public function drone()
    {
        return $this->belongsTo(Drone::class, 'drone_id', 'drone_id');
    }
}
