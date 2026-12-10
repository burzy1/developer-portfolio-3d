<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\ProjectCategory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PublishedProjectEvidenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_exact_evidence_links_only_published_projects_and_never_calls_gemini(): void
    {
        Http::fake();
        config([
            'cache.default' => 'array',
            'portfolio_integrations.ai_enabled' => true,
            'portfolio_integrations.gemini_key' => 'test-key',
            'portfolio_integrations.analytics_enabled' => false,
        ]);

        $category = ProjectCategory::create(['name' => 'Web development', 'slug' => 'web']);
        $fixtures = [
            ['Published rental application', 'rental-application', ['Laravel 13', 'React.js'], 'published', now()->subDay()],
            ['Private project', 'private-project', ['Laravel', 'React'], 'draft', null],
            ['Future project', 'future-project', ['Laravel', 'React'], 'published', now()->addDay()],
            ['Archived project', 'archived-project', ['Laravel', 'React'], 'archived', now()->subDay()],
            ['Deleted project', 'deleted-project', ['Laravel', 'React'], 'published', now()->subDay()],
            ['Other public project', 'other-public-project', ['Laravel', 'React Native'], 'published', now()->subDay()],
        ];
        foreach ($fixtures as [$title, $slug, $technologies, $status, $publishedAt]) {
            $project = Project::create([
                'category_id' => $category->id,
                'title' => $title,
                'slug' => $slug,
                'description' => 'Fixture case study',
                'development_status' => 'completed',
                'publication_status' => $status,
                'published_at' => $publishedAt,
                'additional_technologies' => $technologies,
            ]);
            if ($slug === 'deleted-project') {
                $project->delete();
            }
            if ($slug === 'rental-application') {
                $project->caseStudy()->create([
                    'overview' => 'Architecture fixture',
                    'architecture' => [
                        ['title' => 'Storage', 'description' => 'Database storage', 'technologies' => ['PostgreSQL 18']],
                    ],
                ]);
            }
        }

        $this->postJson('/portfolio-tools/ask', ['question' => 'What has Burhan built with Laravel and React?', 'use_ai' => true])
            ->assertOk()
            ->assertJsonPath('mode', 'local')
            ->assertJsonPath('fallback_reason', null)
            ->assertJsonCount(1, 'sources')
            ->assertJsonPath('sources.0.title', 'Published rental application')
            ->assertJsonPath('sources.0.url', '/projects/rental-application')
            ->assertJsonPath('sources.0.technologies', 'Laravel 13, React.js')
            ->assertDontSee('Private project')
            ->assertDontSee('Future project')
            ->assertDontSee('Archived project')
            ->assertDontSee('Deleted project');

        $this->postJson('/portfolio-tools/ask', ['question' => 'Show published case studies using Postgres'])
            ->assertOk()->assertJsonCount(1, 'sources')
            ->assertJsonPath('sources.0.url', '/projects/rental-application')
            ->assertJsonPath('sources.0.technologies', 'PostgreSQL 18');

        $response = $this->postJson('/portfolio-tools/ask', [
            'question' => 'Show published case studies using UnlistedTestingTechnology',
            'use_ai' => true,
        ])->assertOk()->assertJsonPath('mode', 'local')->assertJsonCount(0, 'sources');
        $this->assertStringContainsString('could not find a published case study', $response->json('answer'));

        $this->postJson('/portfolio-tools/ask', ['question' => 'What has Burhan built with Laravel 12?'])
            ->assertOk()->assertJsonCount(0, 'sources');

        Http::assertNothingSent();
    }
}
