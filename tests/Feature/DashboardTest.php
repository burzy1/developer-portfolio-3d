<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('ordinary users cannot visit the administrator dashboard', function () {
    $this->actingAs(User::factory()->create())->get(route('dashboard'))->assertForbidden();
});

test('verified administrators can visit the dashboard', function () {
    $user = User::factory()->create();
    $user->role=User::ROLE_ADMIN;
    $user->save();
    $this->actingAs($user)->get(route('dashboard'))->assertOk();
});

test('unverified administrators cannot visit the dashboard', function () {
    $user=User::factory()->unverified()->create();
    $user->role=User::ROLE_ADMIN;$user->save();
    $this->actingAs($user)->get(route('dashboard'))->assertRedirect(route('verification.notice'));
});
