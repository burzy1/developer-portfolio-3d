<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Education;
use App\Models\SemesterResult;
use App\Models\AcademicKnowledgeArea;
use App\Services\PortfolioEducationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioEducationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private Education $education;

    protected function setUp(): void
    {
        parent::setUp();

        config(['cache.default' => 'array']);

        $this->admin = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->admin->role = User::ROLE_ADMIN;

        $this->admin->save();

        $this->education = Education::create(
            $this->educationData()
        );
    }

    private function educationData(): array
    {
        return [

            'level' => 'bachelor',

            'qualification' => 'BS Software Engineering',

            'institution' => 'Test University',

            'board' => null,

            'location' => 'Islamabad',

            'field_of_study' => 'Software Engineering',

            'start_year' => 2024,

            'end_year' => 2028,

            'status' => 'in-progress',

            'semester' => 5,

            'total_semesters' => 8,

            'result_type' => 'cgpa',

            'result_obtained' => 3.40,

            'result_total' => 4.00,

            'description' => 'Academic testing record.',

            'coursework' => [
                'Database Systems',
                'Software Engineering',
            ],

            'achievements' => [],

            'is_active' => true,

            'sort_order' => 1,
        ];
    }

    private function semesterData(): array
    {
        return [

            'education_id' => $this->education->id,

            'semester' => 1,

            'gpa' => 3.50,

            'cgpa' => 3.50,

            'status' => 'completed',

            'is_active' => true,
        ];
    }

    private function knowledgeData(): array
    {
        return [

            'title' => 'Software Engineering',

            'description' => 'Software development concepts.',

            'icon' => 'architecture',

            'subjects' => [
                'Software Design',
                'Software Testing',
            ],

            'is_active' => true,

            'sort_order' => 1,
        ];
    }

    /* TEST 01 — PUBLIC EDUCATION */

    public function test_public_education_is_available(): void
    {
        $this->get('/education')

            ->assertOk()

            ->assertInertia(fn (Assert $page) => $page

                ->component('portfolio/education')

                ->has('portfolioEducation', 1)

                ->where(
                    'portfolioEducation.0.institution',
                    'Test University'
                )

                ->where(
                    'portfolioCurrentEducation.semester',
                    5
                )
            );
    }

    /* TEST 02 — HIDDEN EDUCATION */

    public function test_inactive_education_is_hidden(): void
    {
        $this->education->update([
            'is_active' => false,
        ]);

        $service = app(PortfolioEducationService::class);

        $this->assertEmpty(
            $service->getPublicEducation()
        );

        $this->assertNull(
            $service->getCurrentEducation()
        );
    }

    /* TEST 03 — SEMESTER RELATIONSHIPS */

    public function test_semesters_belong_to_education(): void
    {
        $semester = SemesterResult::create(
            $this->semesterData()
        );

        $this->assertEquals(
            $this->education->id,
            $semester->education->id
        );

        $this->assertCount(
            1,
            $this->education->semesterResults
        );
    }

    /* TEST 04 — NUMERIC GPA DATA */

    public function test_public_semester_grades_are_numeric(): void
    {
        SemesterResult::create(
            $this->semesterData()
        );

        $data = app(PortfolioEducationService::class)
            ->getPublicSemesters();

        $this->assertSame(3.50, $data[0]['gpa']);

        $this->assertSame(3.50, $data[0]['cgpa']);
    }

    /* TEST 05 — HIDDEN SEMESTER */

    public function test_inactive_semesters_are_hidden(): void
    {
        SemesterResult::create(
            array_replace(
                $this->semesterData(),
                ['is_active' => false]
            )
        );

        $this->assertEmpty(
            app(PortfolioEducationService::class)
                ->getPublicSemesters()
        );
    }

    /* TEST 06 — HIDDEN PARENT EDUCATION */

    public function test_hidden_education_hides_semester_history(): void
    {
        SemesterResult::create(
            $this->semesterData()
        );

        $this->education->update([
            'is_active' => false,
        ]);

        $this->assertEmpty(
            app(PortfolioEducationService::class)
                ->getPublicSemesters()
        );
    }

    /* TEST 07 — GUEST ACCESS */

    public function test_guests_cannot_access_academic_admin_routes(): void
    {
        foreach ([
            '/admin/educations',
            '/admin/semester-results',
            '/admin/academic-knowledge-areas',
        ] as $url) {

            $this->get($url)
                ->assertRedirect('/login');
        }
    }

    /* TEST 08 — STANDARD USER ACCESS */

    public function test_standard_users_cannot_manage_academic_data(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->actingAs($user);

        $this->getJson('/admin/educations')
            ->assertForbidden();

        $this->postJson(
            '/admin/educations',
            $this->educationData()
        )->assertForbidden();

        $this->postJson(
            '/admin/semester-results',
            $this->semesterData()
        )->assertForbidden();

        $this->postJson(
            '/admin/academic-knowledge-areas',
            $this->knowledgeData()
        )->assertForbidden();
    }

    /* TEST 09 — CREATE EDUCATION */

    public function test_admin_can_create_education(): void
    {
        $data = array_replace(
            $this->educationData(),
            ['institution' => 'New University']
        );

        $this->actingAs($this->admin)

            ->postJson('/admin/educations', $data)

            ->assertCreated();

        $this->assertDatabaseHas('educations', [
            'institution' => 'New University',
        ]);
    }

    /* TEST 10 — UPDATE EDUCATION */

    public function test_admin_can_update_education(): void
    {
        $data = array_replace(
            $this->educationData(),
            ['semester' => 6]
        );

        $this->actingAs($this->admin)

            ->putJson(
                "/admin/educations/{$this->education->id}",
                $data
            )

            ->assertOk();

        $this->assertDatabaseHas('educations', [
            'id' => $this->education->id,
            'semester' => 6,
        ]);
    }

    /* TEST 11 — DELETE AND RESTORE EDUCATION */

    public function test_education_can_be_deleted_and_restored(): void
    {
        $this->actingAs($this->admin)

            ->deleteJson(
                "/admin/educations/{$this->education->id}"
            )

            ->assertOk();

        $this->assertSoftDeleted($this->education);

        $this->patchJson(
            "/admin/educations/{$this->education->id}/restore"
        )->assertOk();

        $this->assertDatabaseHas('educations', [
            'id' => $this->education->id,
            'deleted_at' => null,
            'is_active' => false,
        ]);
    }

    /* TEST 12 — INVALID ACADEMIC RESULT */

    public function test_obtained_result_cannot_exceed_total(): void
    {
        $data = array_replace(
            $this->educationData(),
            ['result_obtained' => 4.50]
        );

        $this->actingAs($this->admin)

            ->postJson('/admin/educations', $data)

            ->assertUnprocessable()

            ->assertJsonValidationErrors([
                'result_obtained',
            ]);
    }

    /* TEST 13 — INVALID SEMESTER LIMIT */

    public function test_current_semester_cannot_exceed_total(): void
    {
        $data = array_replace(
            $this->educationData(),
            ['semester' => 9]
        );

        $this->actingAs($this->admin)

            ->postJson('/admin/educations', $data)

            ->assertUnprocessable()

            ->assertJsonValidationErrors([
                'semester',
            ]);
    }

    /* TEST 14 — CREATE SEMESTER */

    public function test_admin_can_create_semester_result(): void
    {
        $this->actingAs($this->admin)

            ->postJson(
                '/admin/semester-results',
                $this->semesterData()
            )

            ->assertCreated();

        $this->assertDatabaseHas('semester_results', [
            'education_id' => $this->education->id,
            'semester' => 1,
        ]);
    }

    /* TEST 15 — UPDATE SEMESTER */

    public function test_admin_can_update_semester_result(): void
    {
        $semester = SemesterResult::create(
            $this->semesterData()
        );

        $data = array_replace(
            $this->semesterData(),
            ['gpa' => 3.80]
        );

        $this->actingAs($this->admin)

            ->putJson(
                "/admin/semester-results/{$semester->id}",
                $data
            )

            ->assertOk();

        $this->assertEquals(
            3.80,
            (float) $semester->fresh()->gpa
        );
    }

    /* TEST 16 — DUPLICATE SEMESTER */

    public function test_duplicate_semesters_are_rejected(): void
    {
        SemesterResult::create(
            $this->semesterData()
        );

        $this->actingAs($this->admin)

            ->postJson(
                '/admin/semester-results',
                $this->semesterData()
            )

            ->assertUnprocessable()

            ->assertJsonValidationErrors([
                'semester',
            ]);
    }

    /* TEST 17 — INVALID GPA */

    public function test_invalid_gpa_is_rejected(): void
    {
        $data = array_replace(
            $this->semesterData(),
            ['gpa' => 4.80]
        );

        $this->actingAs($this->admin)

            ->postJson(
                '/admin/semester-results',
                $data
            )

            ->assertUnprocessable()

            ->assertJsonValidationErrors([
                'gpa',
            ]);
    }

    /* TEST 18 — CREATE KNOWLEDGE AREA */

    public function test_admin_can_create_knowledge_area(): void
    {
        $this->actingAs($this->admin)

            ->postJson(
                '/admin/academic-knowledge-areas',
                $this->knowledgeData()
            )

            ->assertCreated();

        $this->assertDatabaseHas(
            'academic_knowledge_areas',
            [
                'title' => 'Software Engineering',
            ]
        );
    }

    /* TEST 19 — HIDDEN KNOWLEDGE AREA */

    public function test_inactive_knowledge_areas_are_hidden(): void
    {
        AcademicKnowledgeArea::create(
            array_replace(
                $this->knowledgeData(),
                ['is_active' => false]
            )
        );

        $this->assertEmpty(
            app(PortfolioEducationService::class)
                ->getPublicKnowledgeAreas()
        );
    }

    /* TEST 20 — UPDATE KNOWLEDGE AREA */

    public function test_admin_can_update_knowledge_area(): void
    {
        $area = AcademicKnowledgeArea::create(
            $this->knowledgeData()
        );

        $data = array_replace(
            $this->knowledgeData(),
            ['title' => 'Updated Academic Knowledge']
        );

        $this->actingAs($this->admin)

            ->putJson(
                "/admin/academic-knowledge-areas/{$area->id}",
                $data
            )

            ->assertOk();

        $this->assertDatabaseHas(
            'academic_knowledge_areas',
            [
                'id' => $area->id,
                'title' => 'Updated Academic Knowledge',
            ]
        );
    }
}