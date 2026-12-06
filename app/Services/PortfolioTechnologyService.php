<?php

namespace App\Services;

use App\Models\Technology;
use App\Models\TechnologyCategory;

class PortfolioTechnologyService
{
    public function getPublicTechnologies(): array
    {
        return Technology::query()
            ->active()
            ->ordered()
            ->with('category:id,slug')
            ->get()

            ->map(fn (Technology $technology) => [
                'id' => $technology->id,
                'name' => $technology->name,
                'slug' => $technology->slug,
                'description' => $technology->description,
                'category' => $technology->category->slug,
                'icon' => $technology->icon,
                'color' => $technology->color,
                'status' => $technology->status,
                'featured' => $technology->featured,

            ])

            ->values()
            ->all();
    }

    public function getPublicCategories(): array
    {
        return TechnologyCategory::query()

            ->whereHas(
                'technologies',
                fn ($query) => $query->active()
            )

            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn ($category) => [

                'label' => $category->name,
                'value' => $category->slug,

            ])

            ->values()
            ->all();
    }
}