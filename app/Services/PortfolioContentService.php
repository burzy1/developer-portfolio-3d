<?php

namespace App\Services;

use App\Models\PortfolioContent;
use Illuminate\Database\Eloquent\Builder;

class PortfolioContentService
{
    public const PUBLIC_KEYS = [
        'experience'=>'portfolioExperience', 'achievements'=>'portfolioAchievements',
        'services'=>'portfolioServices', 'process'=>'portfolioDevelopmentProcess',
        'faqs'=>'portfolioServiceFAQs', 'resume'=>'portfolioResume',
        'blog'=>'portfolioBlogPosts', 'settings'=>'portfolioSettings',
        'about'=>'portfolioAbout','philosophy'=>'portfolioPhilosophy','competencies'=>'portfolioCompetencies','learning'=>'portfolioLearning','opportunities'=>'portfolioOpportunities',
    ];

    public function publicQuery(string $kind): Builder
    {
        $query = PortfolioContent::query()->where('kind',$kind)->where('is_active',true);
        if ($kind === 'blog') {
            $query->where('data->status','published')->where('data->isPlaceholder',false)
                ->whereNotNull('data->publishedAt')->where('data->publishedAt','<=',now()->toDateString());
        }
        return $query;
    }

    public function allPublic(): array
    {
        // Only active, published content enters Inertia props. Drafts are never bundled.
        $records = PortfolioContent::query()->where('is_active',true)
            ->whereIn('kind', array_keys(self::PUBLIC_KEYS))
            ->where(function ($query) {
                $query->where('kind','!=','blog')->orWhere(function($query){
                    $query->where('kind','blog')->where('data->status','published')->where('data->isPlaceholder',false)
                        ->whereNotNull('data->publishedAt')->where('data->publishedAt','<=',now()->toDateString());
                });
            })
            ->with(['projects'=>fn($query)=>$query->published()])
            ->orderBy('sort_order')->orderBy('id')->get()->groupBy('kind');
        $output=[];
        foreach (self::PUBLIC_KEYS as $kind=>$key) {
            $items=$records->get($kind,collect())->map(fn($record)=>$this->transform($record))->values();
            $output[$key] = in_array($kind,PortfolioContentSchema::SINGLETONS,true) ? $items->first() : $items->all();
        }
        return $output;
    }

    public function transform(PortfolioContent $record): array
    {
        $data=$record->data;
        // Do not expose internal content flags, deleted project references or unpublished media URLs.
        $field=PortfolioContentSchema::PROJECT_FIELDS[$record->kind] ?? null;
        if ($field) {
            $projects=$record->relationLoaded('projects') ? $record->projects : $record->projects()->published()->get();
            $slugs=$projects->pluck('slug')->values()->all();
            $data[$field]=$field==='relatedProjectSlug' ? ($slugs[0] ?? null) : $slugs;
        }
        foreach (['image','coverImage','organizationLogo'] as $mediaField) {
            if (array_key_exists($mediaField,$data)) $data[$mediaField]=PublicMedia::imageUrl($data[$mediaField]);
        }
        if (array_key_exists('resumeUrl',$data)) $data['resumeUrl']=PublicMedia::resumeUrl($data['resumeUrl']);
        return [...$data,'id'=>$record->id,'isPlaceholder'=>false];
    }

    public function publicBlog(string $slug): array
    {
        return $this->transform($this->publicQuery('blog')->where('key',$slug)->firstOrFail());
    }

    public function settings(): array
    {
        return $this->publicQuery('settings')->where('key','default')->first()?->data ?? [
            'siteName'=>config('app.name'),'availability'=>'unavailable','contactEnabled'=>false,'resumeUrl'=>null,
        ];
    }
}
