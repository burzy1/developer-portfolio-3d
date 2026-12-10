<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Portfolio\LegalPagesController;
use App\Http\Controllers\Portfolio\ProjectController
    as PublicProjectController;

/*
|--------------------------------------------------------------------------
| Public Portfolio Routes
|--------------------------------------------------------------------------
*/

Route::inertia('/', 'portfolio/home')
    ->name('home');

Route::get('/privacy-policy', [LegalPagesController::class, 'privacy'])
    ->name('portfolio.privacy-policy');

Route::get('/terms-and-conditions', [LegalPagesController::class, 'terms'])
    ->name('portfolio.terms-and-conditions');

Route::inertia('/about', 'portfolio/about')
    ->name('portfolio.about');
Route::inertia('/skills', 'portfolio/skills')
    ->name('portfolio.skills');
/* =========================================
   DYNAMIC PUBLIC PROJECTS
========================================= */

Route::get(
    '/projects',
    [PublicProjectController::class, 'index']
)->name('portfolio.projects');

Route::get(
    '/projects/{slug}',
    [PublicProjectController::class, 'show']
)->where('slug', '[a-z0-9-]+')
  ->name('portfolio.projects.show');

Route::inertia(
    '/certifications',
    'portfolio/certifications'
)->name('portfolio.certifications');

Route::inertia(
    '/education',
    'portfolio/education'
)->name('portfolio.education');

Route::inertia(
    '/experience',
    'portfolio/experience'
)->name('portfolio.experience');


Route::inertia(
    '/achievements',
    'portfolio/achievements'
)->name('portfolio.achievements');

Route::inertia(
    '/services',
    'portfolio/services'
)->name('portfolio.services');

Route::inertia(
    '/resume',
    'portfolio/resume'
)->name('portfolio.resume');

Route::get('/documents/Burhan_Ahmad_CV.pdf', \App\Http\Controllers\Portfolio\ResumeDocumentController::class)->name('portfolio.resume.document');

Route::inertia(
    '/blog',
    'portfolio/blog'
)->name('portfolio.blog');

/* =========================================
   DYNAMIC BLOG DETAILS
========================================= */

Route::get('/blog/{slug}', [\App\Http\Controllers\Portfolio\BlogController::class, 'show'])
    ->where('slug', '[a-z0-9-]+')->name('portfolio.blog.show');


/* =========================================
   PROFESSIONAL CONTACT PAGE
========================================= */

Route::inertia(
    '/contact',
    'portfolio/contact'
)->name('portfolio.contact');

Route::post('/contact/inquiries', [\App\Http\Controllers\Portfolio\ContactInquiryController::class, 'store'])
    ->middleware('throttle:5,1')->name('portfolio.contact.store');
Route::get('/media/{media}', [\App\Http\Controllers\Portfolio\PortfolioMediaController::class, 'show'])
    ->whereUuid('media')->name('portfolio.media.show');
/*
|--------------------------------------------------------------------------
| Authenticated Dashboard Routes
|--------------------------------------------------------------------------
*/

require __DIR__.'/portfolio-integrations.php';
require __DIR__.'/portfolio-production.php';

Route::middleware(['auth', 'verified','admin'])->group(function () {

    Route::inertia('/dashboard', 'dashboard')
        ->name('dashboard');

    Route::get('/dashboard/legal-pages', [LegalPagesController::class, 'edit'])
        ->name('dashboard.legal-pages');

    Route::put('/dashboard/legal-pages/{document}', [LegalPagesController::class, 'update'])
        ->whereIn('document', ['privacy-policy', 'terms-and-conditions'])
        ->name('dashboard.legal-pages.update');

    Route::get('/dashboard/{module}', function (string $module) {
        abort_unless(in_array($module, ['profile','technologies','projects','certifications','educations','semester-results','academic-knowledge-areas','experience','achievements','services','process','faqs','resume','blog','about','philosophy','competencies','learning','opportunities','settings','inquiries','media'], true), 404);
        return \Inertia\Inertia::render('admin/manage', ['module' => $module]);
    })->name('dashboard.manage');

});

/*
|--------------------------------------------------------------------------
| Settings Routes
|--------------------------------------------------------------------------
*/

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
