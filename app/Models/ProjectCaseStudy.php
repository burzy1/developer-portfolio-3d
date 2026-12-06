<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectCaseStudy extends Model
{
    protected $fillable = [
        'overview',
        'problem_statement',
        'proposed_solution',
        'project_type',
        'role',
        'features',
        'architecture',
        'database_entities',
        'design_patterns',
        'challenges',
        'security_practices',
        'learning_outcomes',
    ];

    protected function casts(): array
    {
        return [
            'features' => 'array',
            'architecture' => 'array',
            'database_entities' => 'array',
            'design_patterns' => 'array',
            'challenges' => 'array',
            'security_practices' => 'array',
            'learning_outcomes' => 'array',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}