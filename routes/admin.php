<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\ProfileController;
use App\Http\Controllers\Admin\TechnologyController;
use App\Http\Controllers\Admin\ProjectController
    as AdminProjectController;

use App\Http\Controllers\Admin\CertificationController
    as AdminCertificationController;

use App\Http\Controllers\Admin\EducationController
    as AdminEducationController;

use App\Http\Controllers\Admin\SemesterResultController
    as AdminSemesterResultController;

use App\Http\Controllers\Admin\AcademicKnowledgeAreaController
    as AdminAcademicKnowledgeAreaController;

/* =========================================
   ADMINISTRATOR BACKEND ROUTES
========================================= */

Route::middleware([
    'auth',
    'verified',
    'admin',
])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        /* PROFESSIONAL PROFILE */

        Route::get(
            '/profile',
            [ProfileController::class, 'show']
        )->name('profile.show');

        Route::put(
            '/profile',
            [ProfileController::class, 'update']
        )->name('profile.update');

        /* =========================================
            TECHNOLOGY MANAGEMENT
            ========================================= */

            Route::resource(
                'technologies',
                TechnologyController::class
            )->only([
                'index',
                'store',
                'show',
                'update',
                'destroy',
]);

/* =========================================
   CERTIFICATION MANAGEMENT
========================================= */

Route::get(
    'certifications/trash',
    [AdminCertificationController::class, 'trash']
)->name('certifications.trash');

Route::patch(
    'certifications/{id}/restore',
    [AdminCertificationController::class, 'restore']
)->whereNumber('id')
  ->name('certifications.restore');

Route::resource(
    'certifications',
    AdminCertificationController::class
)->only([
    'index',
    'store',
    'show',
    'update',
    'destroy',
]);

/* =========================================
   PROJECT MANAGEMENT
========================================= */

Route::get(
    'projects/trash',
    [AdminProjectController::class, 'trash']
)->name('projects.trash');

Route::patch(
    'projects/{id}/restore',
    [AdminProjectController::class, 'restore']
)->whereNumber('id')
  ->name('projects.restore');

Route::resource(
    'projects',
    AdminProjectController::class
)->only([
    'index',
    'store',
    'show',
    'update',
    'destroy',
]);

/* =========================================
   EDUCATION MANAGEMENT
========================================= */

Route::get(
    'educations/trash',
    [AdminEducationController::class, 'trash']
)->name('educations.trash');

Route::patch(
    'educations/{id}/restore',
    [AdminEducationController::class, 'restore']
)->whereNumber('id')
  ->name('educations.restore');

Route::resource(
    'educations',
    AdminEducationController::class
)->only([
    'index',
    'store',
    'show',
    'update',
    'destroy',
]);

/* =========================================
   SEMESTER RESULTS MANAGEMENT
========================================= */

Route::resource(
    'semester-results',
    AdminSemesterResultController::class
)->parameters([
    'semester-results' => 'semester_result',
])->only([
    'index',
    'store',
    'show',
    'update',
    'destroy',
]);

/* =========================================
   ACADEMIC KNOWLEDGE MANAGEMENT
========================================= */

Route::resource(
    'academic-knowledge-areas',
    AdminAcademicKnowledgeAreaController::class
)->parameters([
    'academic-knowledge-areas' => 'academic_knowledge_area',
])->only([
    'index',
    'store',
    'show',
    'update',
    'destroy',
]);

    // Shared CRUD contract for the remaining portfolio modules.
    Route::prefix('content/{kind}')->where(['kind' => 'experience|achievements|services|process|faqs|resume|blog|settings|about|philosophy|competencies|learning|opportunities'])->name('content.')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\PortfolioContentController::class, 'index'])->name('index');
        Route::post('/', [\App\Http\Controllers\Admin\PortfolioContentController::class, 'store'])->name('store');
        Route::get('/{id}', [\App\Http\Controllers\Admin\PortfolioContentController::class, 'show'])->whereNumber('id')->name('show');
        Route::put('/{id}', [\App\Http\Controllers\Admin\PortfolioContentController::class, 'update'])->whereNumber('id')->name('update');
        Route::delete('/{id}', [\App\Http\Controllers\Admin\PortfolioContentController::class, 'destroy'])->whereNumber('id')->name('destroy');
        Route::patch('/{id}/restore', [\App\Http\Controllers\Admin\PortfolioContentController::class, 'restore'])->whereNumber('id')->name('restore');
    });
    Route::resource('inquiries', \App\Http\Controllers\Admin\ContactInquiryController::class)->only(['index','show','update','destroy']);
    Route::resource('media', \App\Http\Controllers\Admin\PortfolioMediaController::class)->parameters(['media'=>'media'])->only(['index','store','show','update','destroy']);
    Route::get('statistics', \App\Http\Controllers\Admin\PortfolioStatisticsController::class)->name('statistics');
});
