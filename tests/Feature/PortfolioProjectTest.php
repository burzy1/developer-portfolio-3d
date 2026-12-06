<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\Technology;
use App\Models\TechnologyCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioProjectTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private ProjectCategory $category;

    private Project $project;

    protected function setUp(): void
    {
        parent::setUp();

        config(['cache.default' => 'array']);

        $this->admin = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->admin->role = User::ROLE_ADMIN;

        $this->admin->save();

        $this->category = ProjectCategory::create([
            'name' => 'Web Development',
            'slug' => 'web',
        ]);

        $this->project = Project::create([
            'category_id' => $this->category->id,
            'title' => 'Test Project',
            'slug' => 'test-project',
            'description' => 'A portfolio test project.',
            'development_status' => 'completed',
            'publication_status' => 'published',
            'published_at' => now(),
            'featured' => true,
        ]);

        $this->project->caseStudy()->create([
            'overview' => 'Test project overview.',
        ]);
    }

    private function projectData(): array
    {
        return [
            'category_id' => $this->category->id,
            'title' => 'New Project',
            'slug' => 'new-project',
            'description' => 'A new portfolio project.',
            'development_status' => 'in-development',
            'publication_status' => 'draft',
            'featured' => false,
            'sort_order' => 1,
            'technology_ids' => [],
            'case_study' => [
                'overview' => 'New project overview.',
            ],
        ];
    }

    public function test_public_project_list_is_available(): void
    {
        $this->get('/projects')

            ->assertOk()

            ->assertInertia(fn (Assert $page) => $page

                ->has('portfolioProjects', 1)

                ->where(
                    'portfolioProjects.0.slug',
                    'test-project'
                )
            );
    }

    public function test_published_project_details_are_available(): void
    {
        $this->get('/projects/test-project')

            ->assertOk()

            ->assertInertia(fn (Assert $page) => $page

                ->component('portfolio/project-details')

                ->where('project.title', 'Test Project')

                ->where(
                    'caseStudy.overview',
                    'Test project overview.'
                )
            );
    }

    public function test_draft_project_is_not_public(): void
    {
        $this->project->update([
            'publication_status' => 'draft',
        ]);

        $this->get('/projects/test-project')
            ->assertNotFound();

        $this->get('/projects')
            ->assertInertia(fn (Assert $page) =>
                $page->has('portfolioProjects', 0)
            );
    }

    public function test_archived_project_is_not_public(): void
    {
        $this->project->update([
            'publication_status' => 'archived',
        ]);

        $this->get('/projects/test-project')
            ->assertNotFound();
    }

    public function test_unknown_project_returns_404(): void
    {
        $this->get('/projects/unknown-project')
            ->assertNotFound();
    }

    public function test_guests_cannot_access_admin_projects(): void
    {
        $this->get('/admin/projects')
            ->assertRedirect('/login');
    }

    public function test_standard_users_cannot_manage_projects(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->actingAs($user)
            ->getJson('/admin/projects')
            ->assertForbidden();

        $this->actingAs($user)
            ->postJson('/admin/projects', $this->projectData())
            ->assertForbidden();
    }

    public function test_administrator_can_create_project(): void
    {
        $this->actingAs($this->admin)

            ->postJson(
                '/admin/projects',
                $this->projectData()
            )

            ->assertCreated();

        $this->assertDatabaseHas('projects', [
            'slug' => 'new-project',
            'publication_status' => 'draft',
        ]);
    }

    public function test_administrator_can_update_project(): void
    {
        $data = array_replace(
            $this->projectData(),
            [
                'title' => 'Updated Project',
                'slug' => 'test-project',
                'publication_status' => 'published',
            ]
        );

        $this->actingAs($this->admin)

            ->putJson(
                "/admin/projects/{$this->project->id}",
                $data
            )

            ->assertOk();

        $this->assertDatabaseHas('projects', [
            'id' => $this->project->id,
            'title' => 'Updated Project',
        ]);
    }

    public function test_project_can_be_soft_deleted_and_restored(): void
    {
        $this->actingAs($this->admin)

            ->deleteJson(
                "/admin/projects/{$this->project->id}"
            )

            ->assertOk();

        $this->assertSoftDeleted($this->project);

        $this->get('/projects/test-project')
            ->assertNotFound();

        $this->actingAs($this->admin)

            ->patchJson(
                "/admin/projects/{$this->project->id}/restore"
            )

            ->assertOk();

        $this->assertDatabaseHas('projects', [
            'id' => $this->project->id,
            'deleted_at' => null,
            'publication_status' => 'draft',
        ]);
    }

    public function test_project_can_be_connected_to_technologies(): void
    {
        $category = TechnologyCategory::create([
            'name' => 'Frameworks',
            'slug' => 'frameworks',
        ]);

        $technology = Technology::create([
            'category_id' => $category->id,
            'name' => 'Laravel',
            'slug' => 'laravel',
            'description' => 'PHP framework.',
            'icon' => 'laravel',
            'color' => '#FF2D20',
            'status' => 'practicing',
            'is_active' => true,
        ]);

        $data = $this->projectData();

        $data['technology_ids'] = [
            $technology->id,
        ];

        $response = $this->actingAs($this->admin)

            ->postJson('/admin/projects', $data)

            ->assertCreated();

        $this->assertDatabaseHas('project_technology', [
            'project_id' => $response->json('project.id'),
            'technology_id' => $technology->id,
        ]);
    }

    public function test_duplicate_project_slugs_are_rejected(): void
    {
        $data = $this->projectData();

        $data['slug'] = 'test-project';

        $this->actingAs($this->admin)

            ->postJson('/admin/projects', $data)

            ->assertUnprocessable()

            ->assertJsonValidationErrors(['slug']);
    }
}