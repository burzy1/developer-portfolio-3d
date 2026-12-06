<?php
namespace Tests\Feature;

use App\Models\{User,PortfolioContent,PortfolioMedia,ContactInquiry,Project,ProjectCategory};
use App\Services\PortfolioContentService;
use Database\Seeders\{TechnologySeeder,ProjectSeeder,RemainingPortfolioSeeder};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioRemainingContentTest extends TestCase
{
    use RefreshDatabase;
    private User $admin;
    protected function setUp(): void
    {
        parent::setUp();
        config(['cache.default'=>'array']);
        $this->admin=User::factory()->create();$this->admin->role=User::ROLE_ADMIN;$this->admin->save();
    }
    private function payload(string $kind,array $overrides=[]): array
    {
        $source=json_decode(file_get_contents(database_path('data/remaining-content.json')),true,512,JSON_THROW_ON_ERROR);
        $data=match($kind){
            'experience'=>$source['portfolioExperience'][0], 'achievements'=>$source['portfolioAchievements'][0], 'services'=>$source['portfolioServices'][0],
            'process'=>$source['developmentProcess'][0], 'faqs'=>$source['serviceFAQs'][0], 'resume'=>$source['portfolioResume'],
            'blog'=>$source['portfolioBlogPosts'][0], 'about'=>$source['portfolioAbout'], 'philosophy'=>$source['portfolioPhilosophy'][0],
            'competencies'=>$source['technicalCompetencies'][0], 'learning'=>$source['learningRoadmap'][0], 'opportunities'=>['title'=>$source['contactOpportunities'][0]],
            'settings'=>['siteName'=>'Portfolio','availability'=>'available','contactEnabled'=>true,'resumeUrl'=>null],
        };
        unset($data['id']);
        if($kind!=='blog')unset($data['isPlaceholder']);
        foreach(['relatedProjectSlugs','featuredProjectSlugs'] as $key)if(array_key_exists($key,$data))$data[$key]=[];
        if(array_key_exists('relatedProjectSlug',$data))$data['relatedProjectSlug']=null;
        return ['data'=>array_replace($data,$overrides),'is_active'=>true,'sort_order'=>1];
    }
    private function record(string $kind,array $overrides=[]): PortfolioContent
    {
        $payload=$this->payload($kind,$overrides);
        return PortfolioContent::create([...$payload,'kind'=>$kind,'key'=>$payload['data']['slug']??'default']);
    }
    private function inquiry(array $overrides=[]): array
    {
        return array_replace(['inquiryType'=>'general','name'=>'Test Visitor','email'=>'visitor@example.com','company'=>'','phone'=>'','service'=>'','budget'=>'','timeline'=>'','subject'=>'A professional inquiry','message'=>'I would like to discuss a project with you.','consent'=>true],$overrides);
    }
    public function test_all_content_modules_require_admin_authentication(): void
    {
        foreach(array_keys(PortfolioContentService::PUBLIC_KEYS) as $kind)$this->getJson('/admin/content/'.$kind)->assertUnauthorized();
        $this->getJson('/admin/inquiries')->assertUnauthorized();$this->getJson('/admin/media')->assertUnauthorized();$this->getJson('/admin/statistics')->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        foreach(array_keys(PortfolioContentService::PUBLIC_KEYS) as $kind)$this->postJson('/admin/content/'.$kind,$this->payload($kind))->assertForbidden();
        $this->getJson('/admin/inquiries')->assertForbidden();$this->getJson('/admin/media')->assertForbidden();$this->getJson('/admin/statistics')->assertForbidden();
    }
    public function test_every_content_kind_supports_crud_and_private_restore(): void
    {
        $this->actingAs($this->admin);
        foreach(array_keys(PortfolioContentService::PUBLIC_KEYS) as $kind){
            $url='/admin/content/'.$kind;$payload=$this->payload($kind);
            $created=$this->postJson($url,$payload)->assertCreated();$id=$created->json('record.id');
            $this->getJson($url)->assertOk()->assertJsonPath('records.total',1);
            $this->getJson($url.'/'.$id)->assertOk()->assertJsonPath('record.id',$id);
            $this->putJson($url.'/'.$id,[...$payload,'sort_order'=>5])->assertOk()->assertJsonPath('record.sort_order',5);
            $this->deleteJson($url.'/'.$id)->assertOk();$this->assertSoftDeleted('portfolio_content',['id'=>$id]);
            $this->getJson($url.'?trash=1')->assertOk()->assertJsonPath('records.total',1);
            $this->patchJson($url.'/'.$id.'/restore')->assertOk()->assertJsonPath('record.is_active',false);
        }
    }
    public function test_inactive_records_do_not_enter_public_props(): void
    {
        $record=$this->record('experience');$record->update(['is_active'=>false]);
        $this->get('/experience')->assertOk()->assertInertia(fn(Assert $page)=>$page->component('portfolio/experience')->has('portfolioContent.portfolioExperience',0));
        $record->update(['is_active'=>true]);
        $this->get('/experience')->assertInertia(fn(Assert $page)=>$page->has('portfolioContent.portfolioExperience',1));
    }
    public function test_public_pages_use_inertia_not_admin_json(): void
    {
        foreach(['/' =>'home','/about'=>'about','/skills'=>'skills','/projects'=>'projects','/certifications'=>'certifications','/education'=>'education','/experience'=>'experience','/achievements'=>'achievements','/services'=>'services','/resume'=>'resume','/blog'=>'blog','/contact'=>'contact'] as $url=>$page){
            $this->get($url)->assertOk()->assertInertia(fn(Assert $assert)=>$assert->component('portfolio/'.$page)->has('portfolioContent'));
        }
    }
    public function test_cross_kind_access_and_unknown_kind_are_rejected(): void
    {
        $record=$this->record('experience');$this->actingAs($this->admin)->getJson('/admin/content/services/'.$record->id)->assertNotFound();$this->getJson('/admin/content/unknown')->assertNotFound();
    }
    public function test_unexpected_content_fields_are_rejected(): void
    {
        $payload=$this->payload('services',['unexpected'=>'hidden']);
        $this->actingAs($this->admin)->postJson('/admin/content/services',$payload)->assertUnprocessable()->assertJsonValidationErrors(['data']);
    }
    public function test_duplicate_content_slug_is_rejected(): void
    {
        $this->record('services');$this->actingAs($this->admin)->postJson('/admin/content/services',$this->payload('services'))->assertUnprocessable()->assertJsonValidationErrors(['data.slug']);
    }
    public function test_experience_dates_are_validated(): void
    {
        $this->actingAs($this->admin)->postJson('/admin/content/experience',$this->payload('experience',['startDate'=>'2026-05','endDate'=>'2026-01']))->assertUnprocessable()->assertJsonValidationErrors(['data.endDate']);
    }
    public function test_draft_archived_placeholder_and_future_articles_are_private(): void
    {
        $record=$this->record('blog');
        $this->get('/blog/'.$record->key)->assertNotFound();
        $this->get('/blog')->assertInertia(fn(Assert $page)=>$page->has('portfolioContent.portfolioBlogPosts',0));
        foreach([['status'=>'archived','isPlaceholder'=>false,'publishedAt'=>now()->toDateString()],['status'=>'published','isPlaceholder'=>true,'publishedAt'=>now()->toDateString()],['status'=>'published','isPlaceholder'=>false,'publishedAt'=>now()->addDay()->toDateString()]] as $changes){
            $record->update(['data'=>array_replace($record->data,$changes)]);$this->get('/blog/'.$record->key)->assertNotFound();
        }
    }
    public function test_published_article_has_real_detail_and_listing(): void
    {
        $record=$this->record('blog',['status'=>'published','isPlaceholder'=>false,'publishedAt'=>now()->toDateString()]);
        $this->get('/blog/'.$record->key)->assertOk()->assertInertia(fn(Assert $page)=>$page->component('portfolio/blog-details')->where('post.slug',$record->key));
        $this->get('/blog')->assertInertia(fn(Assert $page)=>$page->has('portfolioContent.portfolioBlogPosts',1));
    }
    public function test_empty_or_placeholder_article_cannot_be_published(): void
    {
        $this->actingAs($this->admin)->postJson('/admin/content/blog',$this->payload('blog',['status'=>'published','publishedAt'=>now()->toDateString(),'content'=>[]]))->assertUnprocessable()->assertJsonValidationErrors(['data.content']);
    }
    public function test_related_projects_are_real_and_drafts_are_excluded(): void
    {
        $category=ProjectCategory::create(['name'=>'Web','slug'=>'web']);
        $project=Project::create(['category_id'=>$category->id,'title'=>'Test','slug'=>'test','description'=>'Test','development_status'=>'completed','publication_status'=>'published','published_at'=>now()]);
        $this->actingAs($this->admin)->postJson('/admin/content/experience',$this->payload('experience',['relatedProjectSlugs'=>['test']]))->assertCreated();
        $this->assertDatabaseHas('portfolio_content_project',['project_id'=>$project->id]);
        $service=app(PortfolioContentService::class);
        $this->assertSame(['test'],$service->allPublic()['portfolioExperience'][0]['relatedProjectSlugs']);
        $project->update(['publication_status'=>'draft']);
        $this->assertSame([],$service->allPublic()['portfolioExperience'][0]['relatedProjectSlugs']);
    }
    public function test_contact_requires_consent_and_server_validation(): void
    {
        $this->record('settings');$this->postJson('/contact/inquiries',$this->inquiry(['consent'=>false]))->assertUnprocessable()->assertJsonValidationErrors(['consent']);
        $this->postJson('/contact/inquiries',$this->inquiry(['email'=>'invalid','message'=>'short']))->assertUnprocessable()->assertJsonValidationErrors(['email','message']);
        $this->assertDatabaseCount('contact_inquiries',0);
    }
    public function test_contact_persists_and_is_admin_only(): void
    {
        $this->record('settings');$this->postJson('/contact/inquiries',$this->inquiry())->assertCreated();
        $inquiry=ContactInquiry::firstOrFail();$this->assertNotNull($inquiry->consented_at);$this->assertSame('new',$inquiry->status);
        $this->getJson('/admin/inquiries/'.$inquiry->id)->assertUnauthorized();
        $this->actingAs($this->admin)->getJson('/admin/inquiries/'.$inquiry->id)->assertOk();
        $this->patchJson('/admin/inquiries/'.$inquiry->id,['status'=>'read'])->assertOk();
        $this->deleteJson('/admin/inquiries/'.$inquiry->id)->assertOk();$this->assertDatabaseCount('contact_inquiries',0);
    }
    public function test_disabled_contact_form_and_unpublished_service_are_rejected(): void
    {
        $settings=$this->record('settings',['contactEnabled'=>false]);
        $this->postJson('/contact/inquiries',$this->inquiry())->assertStatus(503);
        $settings->update(['data'=>array_replace($settings->data,['contactEnabled'=>true])]);
        $this->postJson('/contact/inquiries',$this->inquiry(['inquiryType'=>'project','service'=>'unknown-service']))->assertUnprocessable()->assertJsonValidationErrors(['service']);
    }
    public function test_contact_throttle_limits_repeated_submissions(): void
    {
        $this->record('settings');
        for($i=0;$i<5;$i++)$this->postJson('/contact/inquiries',$this->inquiry())->assertCreated();
        $this->postJson('/contact/inquiries',$this->inquiry())->assertTooManyRequests();
        $this->assertDatabaseCount('contact_inquiries',5);
    }
    public function test_media_is_private_by_default_and_requires_explicit_publication(): void
    {
        Storage::fake('local');
        $pdf=UploadedFile::fake()->createWithContent('resume.pdf',"%PDF-1.4\n%%EOF\n");
        $this->actingAs($this->admin)->postJson('/admin/media',['file'=>$pdf])->assertCreated();
        $media=PortfolioMedia::firstOrFail();$this->assertFalse($media->is_public);Storage::disk('local')->assertExists($media->path);
        $this->app['auth']->guard()->logout();
        $this->get('/media/'.$media->id)->assertNotFound();
        $this->actingAs($this->admin)->patchJson('/admin/media/'.$media->id,['is_public'=>true])->assertOk();
        $this->app['auth']->guard()->logout();
        $this->get('/media/'.$media->id)->assertOk()->assertHeader('X-Content-Type-Options','nosniff');
        $this->actingAs($this->admin)->deleteJson('/admin/media/'.$media->id)->assertConflict();
        $this->patchJson('/admin/media/'.$media->id,['is_public'=>false])->assertOk();
        $this->deleteJson('/admin/media/'.$media->id)->assertOk();Storage::disk('local')->assertMissing($media->path);
    }
    public function test_disallowed_media_and_arbitrary_resume_url_are_rejected(): void
    {
        Storage::fake('local');$this->actingAs($this->admin)->postJson('/admin/media',['file'=>UploadedFile::fake()->createWithContent('bad.php','<?php echo 1;')])->assertUnprocessable()->assertJsonValidationErrors(['file']);
        $this->postJson('/admin/content/settings',$this->payload('settings',['resumeUrl'=>'javascript:alert(1)']))->assertUnprocessable()->assertJsonValidationErrors(['data.resumeUrl']);
    }
    public function test_legacy_resume_download_is_controlled_by_settings(): void
    {
        $settings=$this->record('settings',['resumeUrl'=>'/documents/Burhan_Ahmad_CV.pdf']);$this->get('/documents/Burhan_Ahmad_CV.pdf')->assertOk();
        $settings->update(['data'=>array_replace($settings->data,['resumeUrl'=>null])]);$this->get('/documents/Burhan_Ahmad_CV.pdf')->assertNotFound();
    }
    public function test_seed_import_is_idempotent_and_keeps_all_blog_drafts_private(): void
    {
        $this->seed([TechnologySeeder::class,ProjectSeeder::class,RemainingPortfolioSeeder::class]);
        $count=PortfolioContent::count();$this->assertSame(8,PortfolioContent::where('kind','blog')->count());
        $this->assertSame([],app(PortfolioContentService::class)->allPublic()['portfolioBlogPosts']);
        $record=PortfolioContent::where('kind','experience')->firstOrFail();$record->update(['is_active'=>false]);
        $this->seed(RemainingPortfolioSeeder::class);$this->assertSame($count,PortfolioContent::count());$this->assertFalse($record->fresh()->is_active);
    }
    public function test_dashboard_statistics_are_admin_only_and_accurate(): void
    {
        $this->record('experience');$this->record('services');$this->actingAs($this->admin)->getJson('/admin/statistics')->assertOk()->assertJsonPath('statistics.experience',1)->assertJsonPath('statistics.services',1)->assertJsonPath('statistics.published_blog_posts',0);
    }
}
