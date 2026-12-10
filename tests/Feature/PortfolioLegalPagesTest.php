<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('privacy policy is publicly available', function () {
    $this->get(route('portfolio.privacy-policy'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('portfolio/privacy-policy'));
});

test('terms and conditions have their own public page', function () {
    $this->get(route('portfolio.terms-and-conditions'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('portfolio/terms-and-conditions'));
});

function legalEditorAdmin(bool $verified = true): \App\Models\User
{
    $user = \App\Models\User::factory()->create(['email_verified_at' => $verified ? now() : null]);
    $user->role = \App\Models\User::ROLE_ADMIN;
    $user->save();

    return $user;
}

function legalEditorFields(string $document): array
{
    $config = config('portfolio_legal.'.$document);

    return [
        'description' => $config['description'],
        'sections' => array_map(fn ($section) => [
            'heading' => $section['heading'],
            'body' => $section['body'],
        ], $config['sections']),
    ];
}

test('only verified administrators can open or save legal pages', function () {
    $url = '/dashboard/legal-pages';
    $endpoint = $url.'/privacy-policy';
    $this->get($url)->assertRedirect(route('login'));
    $this->putJson($endpoint, [])->assertUnauthorized();
    $this->actingAs(\App\Models\User::factory()->create())->get($url)->assertForbidden();
    $this->putJson($endpoint, [])->assertForbidden();
    $this->actingAs(legalEditorAdmin(false))->get($url)->assertRedirect(route('verification.notice'));
    $this->put($endpoint, [])->assertRedirect(route('verification.notice'));
    $this->assertDatabaseMissing('portfolio_content', ['kind' => 'legal-page']);
});

test('saving one page publishes only that page and keeps stable section IDs', function () {
    $this->actingAs(legalEditorAdmin());
    $this->get('/dashboard/legal-pages')->assertOk()->assertInertia(
        fn (Assert $page) => $page->component('admin/legal-pages')
            ->where('privacy.title', 'Privacy Policy')
            ->where('terms.title', 'Terms & Conditions'),
    );
    $doc = 'privacy-policy';
    $data = legalEditorFields($doc);
    $data['sections'][0]['body'] = 'Updated portfolio privacy text.';
    $this->put('/dashboard/legal-pages/'.$doc, $data)->assertStatus(303)->assertRedirect(route('dashboard.legal-pages'));
    $this->assertDatabaseHas('portfolio_content', ['kind' => 'legal-page', 'key' => $doc, 'is_active' => true]);
    $this->assertDatabaseMissing('portfolio_content', ['kind' => 'legal-page', 'key' => 'terms-and-conditions']);
    $this->get('/privacy-policy')->assertInertia(fn (Assert $page) => $page
        ->where('document.sections.0.id', 'scope')->where('document.sections.0.body', 'Updated portfolio privacy text.'));
    $this->get('/terms-and-conditions')->assertInertia(fn (Assert $page) => $page
        ->where('document.sections.0.body', config('portfolio_legal.terms-and-conditions.sections.0.body')));
    $terms = legalEditorFields('terms-and-conditions');
    $terms['description'] = 'Updated terms summary.';
    $this->put('/dashboard/legal-pages/terms-and-conditions', $terms)->assertStatus(303);
    $this->get('/terms-and-conditions')->assertInertia(fn (Assert $page) => $page->where('document.description', 'Updated terms summary.'));
    $this->get('/privacy-policy')->assertInertia(fn (Assert $page) => $page->where('document.sections.0.body', 'Updated portfolio privacy text.'));
});

test('malformed text and unknown document names are not saved', function () {
    $this->actingAs(legalEditorAdmin());
    $this->putJson('/dashboard/legal-pages/unknown', [])->assertNotFound();
    $data = legalEditorFields('privacy-policy');
    $data['sections'][0]['body'] = str_repeat('a', 5001);
    $this->putJson('/dashboard/legal-pages/privacy-policy', $data)
        ->assertUnprocessable()->assertJsonValidationErrors('sections.0.body');
    $this->assertDatabaseMissing('portfolio_content', ['kind' => 'legal-page']);
});
