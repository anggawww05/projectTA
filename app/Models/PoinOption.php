<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PoinOption extends Model
{
    protected $fillable = [
        'poin_option_id',
        'value',
    ];
    
    public function rules()
    {
        return $this->hasMany(Rule::class);
    }
}
