<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Criteria extends Model
{
    protected $table = 'criteria';

    protected $fillable = [
        'category_id',
        'name',
        'attribute',
        'type',
        'weight',
    ];

    protected $casts = [
        'weight' => 'float',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function rules()
    {
        return $this->hasMany(Rule::class);
    }
}
