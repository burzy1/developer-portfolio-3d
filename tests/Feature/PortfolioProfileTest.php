<?php

namespace Tests\Feature;

use App\Models\Profile;
use App\Models\User;
use App\Services\PortfolioProfileService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioProfileTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private Profile $profile;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'portfolio.owner_email' => 'owner@example.com',
            'cache.default' => 'array',
        ]);
        Cache::flush();
        $this->owner = User::factory()->create([
            'email' => 'owner@example.com',
            'email_verified_at' => now(),
        ]);
        $this->owner->role = User::ROLE_ADMIN;
        $this->owner->save();
        $this->profile = $this->owner->profile()->create([
            'name' => 'Portfolio Test Owner',
            'headline' => 'Software Developer',
            'email' => 'public@example.com',
            'phone' => '+923001234567',
            'phone_display' => '+92 300 1234567',
            'whatsapp' => '923001234567',
            'is_public' => true,
            'show_email' => true,
            'show_phone' => true,
            'show_whatsapp' => true,
        ]);
    }

    public function test_public_visitors_receive_portfolio_profile_information(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) =>
            $page->where('portfolioProfile.name', 'Portfolio Test Owner')
                ->missing('portfolioProfile.password')
                ->missing('portfolioProfile.user_id')
        );
    }

    public function test_guests_cannot_access_administrative_profile(): void
    {
        $this->get('/admin/profile')->assertRedirect('/login');
    }

    public function test_standard_users_cannot_access_administrative_profile(): void
    {
        $user = User::factory()->create(['email_verified_at' => now()]);
        $this->actingAs($user)->get('/admin/profile')->assertForbidden();
    }

    public function test_portfolio_owner_can_retrieve_administrative_profile(): void
    {
        $this->actingAs($this->owner)->getJson('/admin/profile')
            ->assertOk()->assertJsonPath('profile.name', 'Portfolio Test Owner');
    }

    public function test_hidden_contact_information_is_not_returned_publicly(): void
    {
        $this->profile->update([
            'show_email' => false,
            'show_phone' => false,
            'show_whatsapp' => false,
        ]);
        $service = app(PortfolioProfileService::class);
        $service->clearCache();
        $data = $service->getPublicProfile();
        $this->assertNotNull($data);
        foreach (['email', 'phone', 'phoneDisplay', 'whatsapp'] as $key) {
            $this->assertArrayHasKey($key, $data);
            $this->assertNull($data[$key]);
        }
    }

    public function test_inactive_social_links_are_excluded_from_public_data(): void
    {
        $this->profile->socialLinks()->create([
            'platform' => 'github',
            'label' => 'GitHub',
            'url' => 'https://github.com/example',
            'is_active' => false,
        ]);
        $service = app(PortfolioProfileService::class);
        $service->clearCache();
        $data = $service->getPublicProfile();
        $this->assertNotNull($data);
        $this->assertSame([], $data['socialLinks']);
    }

    public function test_invalid_profile_updates_are_rejected(): void
    {
        $this->actingAs($this->owner)->putJson('/admin/profile', [
            'name' => '',
            'email' => 'invalid-email',
        ])->assertUnprocessable()->assertJsonValidationErrors(['name', 'headline', 'email']);
    }

    public function test_portfolio_owner_can_update_profile_information(): void
    {
        $this->actingAs($this->owner)->putJson('/admin/profile', [
            'name' => 'Updated Portfolio Owner',
            'headline' => 'Full-Stack Developer',
            'is_public' => true,
            'show_email' => true,
            'show_phone' => true,
            'show_whatsapp' => true,
        ])->assertOk();
        $this->assertDatabaseHas('profiles', [
            'id' => $this->profile->id,
            'name' => 'Updated Portfolio Owner',
            'headline' => 'Full-Stack Developer',
        ]);
    }
}
