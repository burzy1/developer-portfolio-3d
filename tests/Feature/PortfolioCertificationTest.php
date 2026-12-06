<?php

namespace Tests\Feature;

use App\Models\Certification;
use App\Models\CertificationCategory;
use App\Models\User;
use App\Services\PortfolioCertificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioCertificationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private CertificationCategory $category;

    private Certification $certification;

    /* =========================================
       TEST ENVIRONMENT
    ========================================= */

    protected function setUp(): void
    {
        parent::setUp();

        config(['cache.default' => 'array']);

        $this->admin = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->admin->role = User::ROLE_ADMIN;

        $this->admin->save();

        $this->category = CertificationCategory::create([
            'name' => 'Software Development',
            'slug' => 'development',
            'sort_order' => 1,
        ]);

        $this->certification = Certification::create(
            $this->certificationData()
        );
    }

    private function certificationData(): array
    {
        return [

            'category_id' => $this->category->id,

            'title' => 'Test Certification',

            'slug' => 'test-certification',

            'issuer' => 'Test Training Provider',

            'description' => 'A certification for application testing.',

            'issue_date' =>
                now()->subYear()->format('Y-m'),

            'expiration_date' =>
                now()->addYear()->format('Y-m'),

            'credential_id' => 'TEST-001',

            'credential_url' =>
                'https://example.com/certificate',

            'skills' => [
                'Software Development',
                'Application Testing',
            ],

            'featured' => true,

            'is_active' => true,

            'sort_order' => 1,
        ];
    }

    /* =========================================
       TEST 01 — PUBLIC CERTIFICATIONS
    ========================================= */

    public function test_public_certifications_are_available(): void
    {
        $this->get('/certifications')

            ->assertOk()

            ->assertInertia(fn (Assert $page) => $page

                ->component('portfolio/certifications')

                ->has('portfolioCertifications', 1)

                ->where(
                    'portfolioCertifications.0.title',
                    'Test Certification'
                )

                ->where(
                    'portfolioCertifications.0.category',
                    'development'
                )
            );
    }

    /* =========================================
       TEST 02 — PUBLIC VISIBILITY
    ========================================= */

    public function test_inactive_certifications_are_hidden(): void
    {
        $this->certification->update([
            'is_active' => false,
        ]);

        $data = app(
            PortfolioCertificationService::class
        )->getPublicCertifications();

        $this->assertEmpty($data);
    }

    /* =========================================
       TEST 03 — ACTIVE VALIDITY
    ========================================= */

    public function test_active_certification_validity(): void
    {
        $this->assertSame(
            'active',
            $this->certification->getValidityStatus()
        );
    }

    /* =========================================
       TEST 04 — EXPIRED VALIDITY
    ========================================= */

    public function test_expired_certification_validity(): void
    {
        $this->certification->update([

            'expiration_date' =>
                now()->subMonth()->format('Y-m'),
        ]);

        $this->assertSame(
            'expired',
            $this->certification->getValidityStatus()
        );
    }

    /* =========================================
       TEST 05 — UNKNOWN VALIDITY
    ========================================= */

    public function test_unknown_certification_validity(): void
    {
        $this->certification->update([
            'expiration_date' => null,
        ]);

        $this->assertSame(
            'unknown',
            $this->certification->getValidityStatus()
        );
    }

    /* =========================================
       TEST 06 — GUEST AUTHORIZATION
    ========================================= */

    public function test_guests_cannot_access_admin_certifications(): void
    {
        $this->get('/admin/certifications')

            ->assertRedirect('/login');
    }

    /* =========================================
       TEST 07 — STANDARD USER AUTHORIZATION
    ========================================= */

    public function test_standard_users_cannot_manage_certifications(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->actingAs($user)

            ->getJson('/admin/certifications')

            ->assertForbidden();

        $this->actingAs($user)

            ->postJson(
                '/admin/certifications',
                $this->certificationData()
            )

            ->assertForbidden();

        $this->actingAs($user)

            ->deleteJson(
                "/admin/certifications/{$this->certification->id}"
            )

            ->assertForbidden();
    }

    /* =========================================
       TEST 08 — ADMINISTRATOR ACCESS
    ========================================= */

    public function test_admin_can_list_certifications(): void
    {
        $this->actingAs($this->admin)

            ->getJson('/admin/certifications')

            ->assertOk()

            ->assertJsonPath(
                'certifications.data.0.title',
                'Test Certification'
            );
    }

    /* =========================================
       TEST 09 — CREATE CERTIFICATION
    ========================================= */

    public function test_admin_can_create_certification(): void
    {
        $data = array_replace(
            $this->certificationData(),
            [
                'title' => 'New Certification',
                'slug' => 'new-certification',
            ]
        );

        $this->actingAs($this->admin)

            ->postJson('/admin/certifications', $data)

            ->assertCreated();

        $this->assertDatabaseHas('certifications', [
            'slug' => 'new-certification',
            'title' => 'New Certification',
        ]);
    }

    /* =========================================
       TEST 10 — UPDATE CERTIFICATION
    ========================================= */

    public function test_admin_can_update_certification(): void
    {
        $data = array_replace(
            $this->certificationData(),
            [
                'title' => 'Updated Certification',
                'featured' => false,
            ]
        );

        $this->actingAs($this->admin)

            ->putJson(
                "/admin/certifications/{$this->certification->id}",
                $data
            )

            ->assertOk();

        $this->assertDatabaseHas('certifications', [

            'id' => $this->certification->id,

            'title' => 'Updated Certification',

            'featured' => false,
        ]);
    }

    /* =========================================
       TEST 11 — DELETE AND RESTORE
    ========================================= */

    public function test_certification_can_be_deleted_and_restored(): void
    {
        $this->actingAs($this->admin)

            ->deleteJson(
                "/admin/certifications/{$this->certification->id}"
            )

            ->assertOk();

        $this->assertSoftDeleted($this->certification);

        $this->assertEmpty(
            app(PortfolioCertificationService::class)
                ->getPublicCertifications()
        );

        $this->actingAs($this->admin)

            ->patchJson(
                "/admin/certifications/{$this->certification->id}/restore"
            )

            ->assertOk();

        $this->assertDatabaseHas('certifications', [

            'id' => $this->certification->id,

            'deleted_at' => null,

            'is_active' => false,
        ]);
    }

    /* =========================================
       TEST 12 — DUPLICATE SLUG
    ========================================= */

    public function test_duplicate_certification_slug_is_rejected(): void
    {
        $this->actingAs($this->admin)

            ->postJson(
                '/admin/certifications',
                $this->certificationData()
            )

            ->assertUnprocessable()

            ->assertJsonValidationErrors(['slug']);
    }

    /* =========================================
       TEST 13 — INVALID EXPIRATION DATE
    ========================================= */

    public function test_invalid_expiration_date_is_rejected(): void
    {
        $data = array_replace(
            $this->certificationData(),
            [
                'slug' => 'invalid-expiration-test',

                'issue_date' => '2025-06',

                'expiration_date' => '2024-06',
            ]
        );

        $this->actingAs($this->admin)

            ->postJson('/admin/certifications', $data)

            ->assertUnprocessable()

            ->assertJsonValidationErrors([
                'expiration_date',
            ]);
    }

    /* =========================================
       TEST 14 — INVALID CREDENTIAL URL
    ========================================= */

    public function test_invalid_credential_url_is_rejected(): void
    {
        $data = array_replace(
            $this->certificationData(),
            [
                'slug' => 'invalid-url-test',

                'credential_url' =>
                    'javascript:alert(1)',
            ]
        );

        $this->actingAs($this->admin)

            ->postJson('/admin/certifications', $data)

            ->assertUnprocessable()

            ->assertJsonValidationErrors([
                'credential_url',
            ]);
    }
}