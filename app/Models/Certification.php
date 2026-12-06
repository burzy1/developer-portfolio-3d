<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certification extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'category_id',
        'title',
        'slug',
        'issuer',
        'description',
        'issue_date',
        'expiration_date',
        'credential_id',
        'credential_url',
        'image',
        'issuer_logo',
        'skills',
        'featured',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'skills' => 'array',
            'featured' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /* CATEGORY RELATIONSHIP */

    public function category(): BelongsTo
    {
        return $this->belongsTo(
            CertificationCategory::class,
            'category_id'
        );
    }

    /* ACTIVE CERTIFICATIONS */

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /* FEATURED CERTIFICATIONS */

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('featured', true);
    }

    /* DISPLAY ORDER */

    public function scopeOrdered(Builder $query): Builder
    {
        return $query
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /* CERTIFICATION VALIDITY */

    public function getValidityStatus(): string
    {
        $currentMonth = now()->format('Y-m');

        if (
            $this->issue_date &&
            $this->issue_date > $currentMonth
        ) {
            return 'unknown';
        }

        if (!$this->expiration_date) {
            return 'unknown';
        }

        return $this->expiration_date < $currentMonth
            ? 'expired'
            : 'active';
    }
}