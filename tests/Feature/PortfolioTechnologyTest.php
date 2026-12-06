<?php
namespace Tests\Feature;

use App\Models\{User, Technology, TechnologyCategory, Project, ProjectCategory};
use App\Services\PortfolioTechnologyService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioTechnologyTest extends TestCase
{
    use RefreshDatabase;
    private User $admin;
    private TechnologyCategory $category;
    private Technology $technology;
    protected function setUp(): void
    {
        parent::setUp();
        $this->admin=User::factory()->create();
        $this->admin->role=User::ROLE_ADMIN;$this->admin->save();
        $this->category=TechnologyCategory::create(['name'=>'Languages','slug'=>'languages','sort_order'=>1]);
        $this->technology=Technology::create($this->data());
    }
    private function data(array $overrides=[]): array
    {
        return array_replace(['category_id'=>$this->category->id,'name'=>'PHP','slug'=>'php','description'=>'Programming language','icon'=>'php','color'=>'#8993BE','status'=>'practicing','featured'=>true,'is_active'=>true,'sort_order'=>1],$overrides);
    }
    public function test_public_technology_data(): void
    {
        $this->get('/skills')->assertOk()->assertInertia(fn(Assert $page)=>$page->component('portfolio/skills')->has('portfolioTechnologies',1)->where('portfolioTechnologies.0.slug','php'));
    }
    public function test_inactive_technology_and_empty_category_are_hidden(): void
    {
        $this->technology->update(['is_active'=>false]);
        $service=app(PortfolioTechnologyService::class);
        $this->assertEmpty($service->getPublicTechnologies());$this->assertEmpty($service->getPublicCategories());
    }
    public function test_guest_is_denied(): void { $this->get('/admin/technologies')->assertRedirect('/login'); }
    public function test_non_admin_is_denied(): void { $this->actingAs(User::factory()->create())->postJson('/admin/technologies',$this->data())->assertForbidden(); }
    public function test_admin_can_list(): void { $this->actingAs($this->admin)->getJson('/admin/technologies')->assertOk()->assertJsonPath('technologies.data.0.slug','php'); }
    public function test_admin_can_create(): void { $this->actingAs($this->admin)->postJson('/admin/technologies',$this->data(['name'=>'JavaScript','slug'=>'javascript']))->assertCreated();$this->assertDatabaseHas('technologies',['slug'=>'javascript']); }
    public function test_admin_can_update(): void { $this->actingAs($this->admin)->putJson('/admin/technologies/'.$this->technology->id,$this->data(['featured'=>false]))->assertOk();$this->assertFalse($this->technology->fresh()->featured); }
    public function test_invalid_duplicate_and_color_are_rejected(): void { $this->actingAs($this->admin)->postJson('/admin/technologies',$this->data(['color'=>'red']))->assertUnprocessable()->assertJsonValidationErrors(['slug','color']); }
    public function test_admin_can_delete_unlinked_technology(): void { $this->actingAs($this->admin)->deleteJson('/admin/technologies/'.$this->technology->id)->assertOk();$this->assertModelMissing($this->technology); }
    public function test_linked_technology_cannot_be_deleted_even_when_project_is_trashed(): void
    {
        $category=ProjectCategory::create(['name'=>'Web','slug'=>'web']);
        $project=Project::create(['category_id'=>$category->id,'title'=>'Test','slug'=>'test','description'=>'Test','development_status'=>'completed','publication_status'=>'draft']);
        $project->technologies()->attach($this->technology->id);
        $this->actingAs($this->admin)->deleteJson('/admin/technologies/'.$this->technology->id)->assertConflict();
        $project->delete();
        $this->deleteJson('/admin/technologies/'.$this->technology->id)->assertConflict();
    }
}
