<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Education extends Model
{
    use SoftDeletes;
    protected $table = 'educations';

    public const LEVELS = [
        'matriculation',
        'intermediate',
        'bachelor',
        'master',
        'doctorate',
        'other',
    ];

    public const STATUSES = [
        'completed',
        'in-progress',
        'planned',
    ];

    public const RESULT_TYPES = [
        'marks',
        'gpa',
        'cgpa',
    ];

    protected $fillable = [
        'level',
        'qualification',
        'institution',
        'board',
        'location',
        'field_of_study',
        'start_year',
        'end_year',
        'status',
        'semester',
        'total_semesters',
        'result_type',
        'result_obtained',
        'result_total',
        'logo',
        'description',
        'coursework',
        'achievements',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'start_year' => 'integer',
            'end_year' => 'integer',
            'semester' => 'integer',
            'total_semesters' => 'integer',
            'result_obtained' => 'decimal:2',
            'result_total' => 'decimal:2',
            'coursework' => 'array',
            'achievements' => 'array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function semesterResults(): HasMany
    {
        return $this->hasMany(SemesterResult::class)
            ->orderBy('semester');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    public function scopeCurrentDegree(Builder $query): Builder
    {
        return $query
            ->where('level', 'bachelor')
            ->where('status', 'in-progress');
    }
}