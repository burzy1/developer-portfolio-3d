<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class PortfolioContent extends Model
{
    use SoftDeletes;

    protected $table = 'portfolio_content';
    protected $fillable = ['kind', 'key', 'data', 'is_active', 'sort_order'];
    protected function casts(): array
    {
        return ['data' => 'array', 'is_active' => 'boolean', 'sort_order' => 'integer'];
    }
    public function projects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class, 'portfolio_content_project')
            ->withPivot('sort_order')->orderByPivot('sort_order');
    }
}
