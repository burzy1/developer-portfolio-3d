<?php
namespace Tests\Feature;
use App\Models\{Project,ProjectCategory,Education,PortfolioContent};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;
class PortfolioAssistantTest extends TestCase {
    use RefreshDatabase;
    protected function setUp():void {
        parent::setUp();
        config(['cache.default'=>'array','portfolio_integrations.ai_enabled'=>true,'portfolio_integrations.gemini_key'=>'test-key','portfolio_integrations.gemini_model'=>'gemini-test','portfolio_integrations.analytics_enabled'=>false]);
        $category=ProjectCategory::create(['name'=>'Web','slug'=>'web']);
        foreach([['GradeAxis','gradeaxis','published'],['Private secret project','private-secret','draft']] as [$title,$slug,$status]){
            Project::create(['category_id'=>$category->id,'title'=>$title,'slug'=>$slug,'description'=>'Test Python application.','development_status'=>'completed','publication_status'=>$status,'published_at'=>$status==='published'?now():null,'additional_technologies'=>['Python','FastAPI']]);
        }
        Education::create([
            'level' => 'bachelor',
            'qualification' => 'BS Software Engineering',
            'institution' => 'Test University',
            'field_of_study' => 'Software Engineering',
            'description' => 'Software engineering degree for assistant testing.',
            'start_year' => 2024,
            'end_year' => 2028,
            'status' => 'in-progress',
            'semester' => 5,
            'result_type' => 'cgpa',
            'result_obtained' => 3.40,
            'result_total' => 4,
            'is_active' => true,
        ]);
        PortfolioContent::create(['kind'=>'experience','key'=>'fixture','data'=>['title'=>'Python experience','description'=>'Python experience, not a project.'],'is_active'=>true,'sort_order'=>1]);
    }
    public function test_local_project_and_education_filtering():void {
        Http::fake();
        $this->postJson('/portfolio-tools/ask',['question'=>'Which projects use Python?','use_ai'=>false])->assertOk()->assertJsonPath('mode','local')->assertJsonCount(1,'sources')->assertJsonPath('sources.0.title','GradeAxis');
        $this->postJson('/portfolio-tools/ask',['question'=>'Tell me about education','use_ai'=>false])->assertOk()->assertJsonPath('sources.0.type','education')->assertJsonPath('sources.0.title','BS Software Engineering');
        Http::assertNothingSent();
    }
    public function test_gemini_uses_only_matching_public_facts():void {
        Http::fake(['https://generativelanguage.googleapis.com/*'=>Http::response(['candidates'=>[['content'=>['parts'=>[['text'=>'GradeAxis uses Python.']]]]]],200)]);
        $this->postJson('/portfolio-tools/ask',['question'=>'Which projects use Python?','use_ai'=>true])->assertOk()->assertJsonPath('mode','gemini')->assertJsonPath('sources.0.title','GradeAxis');
        Http::assertSent(function($request){$body=json_encode($request->data());return str_contains($body,'GradeAxis')&&!str_contains($body,'Private secret project')&&!str_contains($body,'Python experience');});
    }
    public function test_gemini_failure_falls_back_and_guest_cannot_test_admin():void {
        Http::fake(['https://generativelanguage.googleapis.com/*'=>Http::response(['error'=>['status'=>'RESOURCE_EXHAUSTED']],429)]);
        $this->postJson('/portfolio-tools/ask',['question'=>'Which projects use Python?','use_ai'=>true])->assertOk()->assertJsonPath('mode','local')->assertJsonPath('fallback_reason','http_429');
        $this->postJson('/admin/integrations/test-gemini')->assertUnauthorized();
    }
}
