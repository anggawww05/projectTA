<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BooleanCriteria extends Model
{
    protected $table = 'boolean_criteria';

    protected $fillable = [
        'attribute',
        'value',
    ];

    protected $casts = [
        'value' => 'boolean',
    ];

    public function rules()
    {
        return $this->hasMany(Rule::class, 'boolean_criteria_id');
    }
}