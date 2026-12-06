<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SemesterResult extends Model
{
    public const STATUSES = [
        'completed',
        'in-progress',
        'upcoming',
    ];

    protected $fillable = [
        'education_id',
        'semester',
        'gpa',
        'cgpa',
        'status',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'semester' => 'integer',
            'gpa' => 'decimal:2',
            'cgpa' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function education(): BelongsTo
    {
        return $this->belongsTo(Education::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeCompleted(Builder $query): Builder
    {
        return $query->where('status', 'completed');
    }
}