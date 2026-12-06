<?php
use App\Http\Controllers\Portfolio\IntegrationController;
use Illuminate\Support\Facades\Route;
Route::inertia('/insights','portfolio/insights')->name('portfolio.insights');
Route::post('/portfolio-tools/ask',[IntegrationController::class,'ask'])->middleware('throttle:8,1')->name('portfolio.tools.ask');
Route::get('/portfolio-tools/github',[IntegrationController::class,'github'])->middleware('throttle:20,1')->name('portfolio.tools.github');
Route::middleware(['auth','verified','admin'])->group(function(){
    Route::get('/dashboard/integrations',[IntegrationController::class,'admin'])->name('dashboard.integrations');
    Route::post('/admin/integrations/test-gemini',[IntegrationController::class,'testGemini'])->middleware('throttle:3,1')->name('admin.integrations.gemini');
    Route::post('/admin/integrations/refresh-github',[IntegrationController::class,'refreshGithub'])->middleware('throttle:3,1')->name('admin.integrations.github');
});
