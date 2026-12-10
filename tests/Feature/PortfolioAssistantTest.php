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
    public function test_public_visitor_cannot_enable_gemini(): void
    {
        Http::fake();
        $this->postJson('/portfolio-tools/ask', ['question' => 'Which projects use Python?', 'use_ai' => true])
            ->assertOk()->assertJsonPath('mode', 'local')->assertJsonPath('fallback_reason', null)
            ->assertJsonPath('sources.0.url', '/projects/gradeaxis')->assertJsonCount(1, 'sources');
        $this->postJson('/admin/integrations/test-gemini')->assertUnauthorized();
        Http::assertNothingSent();
    }

    public function test_roman_urdu_variants_stay_local(): void
    {
        Http::fake();
        foreach (['Aaap kaise ho', 'Aap kaisay hain?', 'Hey! Kaise ho aap?', 'Kia haal hai?'] as $question) {
            $this->postJson('/portfolio-tools/ask', ['question' => $question])
                ->assertOk()->assertJsonPath('mode', 'conversation')
                ->assertJsonPath('answer', 'Main theek hoon, shukriya! Aap kaise hain?')
                ->assertJsonCount(0, 'sources');
        }
        $this->assertNull(app(\App\Services\PortfolioKnowledge::class)->greeting('Aap Laravel kaise use karte ho?'));
        Http::assertNothingSent();
    }

    public function test_starting_point_is_grounded_in_the_previous_public_project_list(): void
    {
        Http::fake();
        $path = '/portfolio-tools/ask';
        $question = 'which project to look at first';
        $this->postJson($path, ['question' => $question])->assertOk()->assertJsonCount(0, 'sources')
            ->assertJsonPath('context', null);
        $prior = $this->postJson($path, ['question' => 'what you built with Python'])->assertOk()
            ->assertJsonCount(1, 'sources')->assertJsonPath('sources.0.url', '/projects/gradeaxis')->json('context');
        $this->postJson($path, ['question' => $question, 'previous_question' => $prior])
            ->assertOk()->assertJsonPath('answer', 'Start with **GradeAxis**, the first matching published project in the list. The case study lists: Python.')
            ->assertJsonCount(1, 'sources')->assertJsonPath('sources.0.url', '/projects/gradeaxis')
            ->assertJsonPath('context', $prior)->assertDontSee('Private secret project');
        $unknown = 'Show projects using UnlistedTestingTechnology.';
        $this->postJson($path, ['question' => $unknown])->assertOk()->assertJsonCount(0, 'sources');
        $this->postJson($path, ['question' => $question, 'previous_question' => $unknown])
            ->assertOk()->assertJsonCount(0, 'sources');
        $this->postJson($path, ['question' => $question, 'previous_question' => 'Tell me about education'])
            ->assertOk()->assertJsonCount(0, 'sources');
        Http::assertNothingSent();
    }
}
