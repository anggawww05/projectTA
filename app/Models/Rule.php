<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rule extends Model
{
    protected $fillable = [
        'category_id',
        'criteria_id',
        'operator_option_id',
        'boolean_criteria_id',
        'poin_option_id',
        'value',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function criteria()
    {
        return $this->belongsTo(Criteria::class);
    }

    public function poinOption()
    {
        return $this->belongsTo(PoinOption::class);
    }

    public function operatorOption()
    {
        return $this->belongsTo(OperatorOption::class);
    }

    public function booleanCriteria()
    {
        return $this->belongsTo(BooleanCriteria::class);
    }
}
