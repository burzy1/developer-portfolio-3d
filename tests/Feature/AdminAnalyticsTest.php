<?php

namespace Tests\Feature;

use App\Models\{User, Technology, TechnologyCategory, Education, Project, ProjectCategory};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $user = User::factory()->create(['email_verified_at'=>now()]);
        $user->role = User::ROLE_ADMIN;
        $user->save();
        return $user;
    }

    public function test_analytics_are_protected(): void
    {
        $this->getJson('/admin/statistics')->assertUnauthorized();
        $this->actingAs(User::factory()->create(['email_verified_at'=>now()]))->getJson('/admin/statistics')->assertForbidden();
    }

    public function test_empty_analytics_have_zero_counts(): void
    {
        $this->actingAs($this->admin())->getJson('/admin/statistics')->assertOk()
            ->assertJsonPath('statistics.projects', 0)
            ->assertJsonPath('analytics.project_status.0.value', 0)
            ->assertJsonPath('analytics.technology_status.0.value', 0)
            ->assertJsonPath('analytics.semester_results', []);
    }

    public function test_distributions_reflect_current_records_and_exclude_trashed_projects(): void
    {
        $category = TechnologyCategory::create(['name'=>'Languages','slug'=>'languages','sort_order'=>1]);
        Technology::create(['category_id'=>$category->id,'name'=>'PHP','slug'=>'php','description'=>'Language','icon'=>'php','color'=>'#8993BE','status'=>'practicing','featured'=>false,'is_active'=>true,'sort_order'=>1]);
        $projectCategory = ProjectCategory::create(['name'=>'Web','slug'=>'web']);
        $project = Project::create(['category_id'=>$projectCategory->id,'title'=>'Example','slug'=>'example','description'=>'Example','development_status'=>'completed','publication_status'=>'draft']);
        $this->actingAs($this->admin())->getJson('/admin/statistics')->assertOk()
            ->assertJsonPath('analytics.project_status.0.value',1)
            ->assertJsonPath('analytics.technology_status.1.value',1)
            ->assertJsonPath('analytics.technology_categories.0.value',1);
        $project->delete();
        $this->getJson('/admin/statistics')->assertOk()->assertJsonPath('analytics.project_status.0.value',0);
    }

    public function test_academic_chart_keeps_missing_grades_null_and_excludes_upcoming_semesters(): void
    {
        $degree=Education::create(['level'=>'bachelor','qualification'=>'BS','institution'=>'University','location'=>'Pakistan','field_of_study'=>'Software Engineering','status'=>'in-progress','semester'=>3,'total_semesters'=>8,'description'=>'Test degree','is_active'=>true,'sort_order'=>1]);
        $degree->semesterResults()->create(['semester'=>1,'gpa'=>3.18,'cgpa'=>null,'status'=>'completed','is_active'=>true]);
        $degree->semesterResults()->create(['semester'=>2,'gpa'=>3.67,'cgpa'=>3.40,'status'=>'completed','is_active'=>true]);
        $degree->semesterResults()->create(['semester'=>3,'gpa'=>null,'cgpa'=>null,'status'=>'in-progress','is_active'=>true]);
        $this->actingAs($this->admin())->getJson('/admin/statistics')->assertOk()
            ->assertJsonCount(2,'analytics.semester_results')
            ->assertJsonPath('analytics.semester_results.0.gpa',3.18)
            ->assertJsonPath('analytics.semester_results.0.cgpa',null)
            ->assertJsonPath('analytics.semester_results.1.gpa',3.67);
    }
}
