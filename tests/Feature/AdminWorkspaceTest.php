<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminWorkspaceTest extends TestCase
{
    use RefreshDatabase;

    private const MODULES = ['profile','technologies','projects','certifications','educations','semester-results','academic-knowledge-areas','experience','achievements','services','process','faqs','resume','blog','about','philosophy','competencies','learning','opportunities','settings','inquiries','media'];

    private function administrator(bool $verified = true): User
    {
        $user = User::factory()->create(['email_verified_at' => $verified ? now() : null]);
        $user->role = User::ROLE_ADMIN;
        $user->save();
        return $user;
    }

    public function test_guests_cannot_open_management_pages(): void
    {
        foreach (self::MODULES as $module) {
            $this->get('/dashboard/'.$module)->assertRedirect(route('login'));
        }
    }

    public function test_standard_users_cannot_open_management_pages(): void
    {
        $this->actingAs(User::factory()->create(['email_verified_at' => now()]));
        foreach (self::MODULES as $module) {
            $this->get('/dashboard/'.$module)->assertForbidden();
        }
    }

    public function test_unverified_administrators_are_redirected(): void
    {
        $this->actingAs($this->administrator(false))->get('/dashboard/projects')->assertRedirect(route('verification.notice'));
    }

    public function test_verified_administrators_receive_inertia_management_pages(): void
    {
        $this->actingAs($this->administrator());
        foreach (self::MODULES as $module) {
            $this->get('/dashboard/'.$module)->assertOk()->assertInertia(fn (Assert $page) => $page->component('admin/manage')->where('module', $module));
        }
    }

    public function test_unknown_management_page_is_not_available(): void
    {
        $this->actingAs($this->administrator())->get('/dashboard/not-a-module')->assertNotFound();
    }

    public function test_json_endpoints_remain_separate_from_dashboard_pages(): void
    {
        $this->actingAs($this->administrator())->getJson('/admin/statistics')->assertOk()->assertJsonStructure(['statistics'=>['projects','technologies','certifications','inquiries']]);
        $this->getJson('/admin/projects')->assertOk()->assertJsonStructure(['projects'=>['data'],'categories','technologies']);
    }
}
