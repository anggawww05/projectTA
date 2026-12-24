<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OperatorOption extends Model
{
    protected $fillable = [
        'operator_option_id',
        'value',
        'label',
    ];
    
    public function rules()
    {
        return $this->hasMany(Rule::class);
    }
}
