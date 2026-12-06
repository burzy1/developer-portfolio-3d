<?php
namespace Database\Seeders;
use App\Models\{PortfolioMedia,Project,ProjectCategory,Technology,User};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\{DB,Storage};
/** Replace only the existing JavaScript quiz portfolio entry. Preserve its ID and slug. */
final class QuizoraShowcaseSeeder extends Seeder
{
 public function run(): void
 {
  if(DB::connection()->getDatabaseName()!=='developer_portfolio') throw new \RuntimeException('Select the DeveloperPortfolio database named developer_portfolio.');
  $owner=User::where('email',config('portfolio.owner_email'))->where('role','admin')->whereNotNull('email_verified_at')->firstOrFail();
  $category=ProjectCategory::where('slug','web')->firstOrFail();
  $project=Project::withTrashed()->where('slug','advanced-javascript-quiz-app')->firstOrFail();
  if($project->trashed()) throw new \RuntimeException('Restore the original quiz project explicitly before importing.');
  if(Project::withTrashed()->where('slug','quizora-ai')->where('id','!=',$project->id)->exists()) throw new \RuntimeException('A separate Quizora record already exists. Resolve that duplicate before importing.');
  if(!in_array($project->title,['Advanced JavaScript Quiz App','Quizora AI — Intelligent Learning & Assessment'],true)) throw new \RuntimeException('Unexpected existing project title. No changes made.');
  $manifest=json_decode(file_get_contents(database_path('data/quizora-showcase/manifest.json')),true,512,JSON_THROW_ON_ERROR);
  $created=[];$disk=Storage::disk('local');
  try {
   DB::transaction(function()use($owner,$category,$project,$manifest,$disk,&$created){
    $project=Project::whereKey($project->id)->lockForUpdate()->firstOrFail();
    $backup='portfolio-import-backups/quizora-original-'.$project->id.'.json';
    if(!$disk->exists($backup)){
     $original=['project'=>$project->getAttributes(),'technology_ids'=>$project->technologies()->pluck('technologies.id')->all(),'case_study'=>$project->caseStudy()->first()?->getAttributes(),'images'=>$project->images()->get()->map(fn($i)=>$i->getAttributes())->all()];
     if(!$disk->put($backup,json_encode($original,JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR)))throw new \RuntimeException('Could not back up existing project.');
    }
    $urls=[];
    foreach($manifest as $entry){
     if(!preg_match('/^0[1-4]-[a-z-]+\.webp$/D',$entry['filename']))throw new \RuntimeException('Invalid image filename');
     $file=database_path('data/quizora-showcase/'.$entry['filename']);
     if(!is_file($file)||hash_file('sha256',$file)!==$entry['sha256'])throw new \RuntimeException('Missing or modified image');
     $size=getimagesize($file);if(!$size||$size['mime']!=='image/webp'||$size[0]*$size[1]>40000000||filesize($file)>10485760)throw new \RuntimeException('Invalid WebP asset');
     $path='portfolio-media/quizora-'.$entry['sha256'].'.webp';$media=PortfolioMedia::where('path',$path)->first();
     if($media&&!$media->is_public)throw new \RuntimeException('A matching asset is explicitly private; no publication override attempted.');
     if(!$disk->exists($path)){if(!$disk->put($path,file_get_contents($file)))throw new \RuntimeException('Unable to store image');$created[]=$path;}
     elseif(hash('sha256',$disk->get($path))!==$entry['sha256'])throw new \RuntimeException('Media path content mismatch');
     if(!$media)$media=PortfolioMedia::create(['path'=>$path,'original_name'=>'quizora-'.$entry['filename'],'mime_type'=>'image/webp','size'=>filesize($file),'is_public'=>true,'uploaded_by'=>$owner->id]);
     $urls[$entry['filename']]=['url'=>'/media/'.$media->id,'caption'=>$entry['caption']];
    }
    if(count($urls)!==4||!isset($urls['01-home.webp']))throw new \RuntimeException('Expected four verified showcase images.');
    $project->update(['category_id'=>$category->id,'title'=>'Quizora AI — Intelligent Learning & Assessment','description'=>'A full-stack assessment and learning application with student registration, role-based question authoring, server-graded timed quizzes, difficulty progression, three lifelines, attempt reviews, learner analytics and optional Gemini-assisted question drafts. Initial implementation; full integration verification is pending.','image'=>$urls['01-home.webp']['url'],'github_url'=>null,'live_url'=>null,'development_status'=>'in-development','additional_technologies'=>['Laravel Blade','React','TypeScript','MySQL','Vite','CSS','Gemini API (optional)','PHPUnit']]);
    $project->technologies()->sync(Technology::whereIn('slug',['laravel','php','react','typescript','mysql','javascript','html5','css3','git'])->pluck('id')->all());
    $project->caseStudy()->updateOrCreate([], [
     'overview'=>'Quizora AI is the full-stack successor to my browser-only Advanced JavaScript Quiz App. The original public repository is preserved as a learning milestone. The new implementation uses a relational database and authenticated workspace; showcase captures use synthetic data and are not evidence of a live deployment.',
     'problem_statement'=>'Browser-only scores and hardcoded questions limit trusted assessment, multi-user progress and maintainable question authoring.',
     'proposed_solution'=>'Move assessment logic and scoring to Laravel, persist the question bank and attempts in MySQL, and expose a typed React workspace with student and staff capabilities.',
     'project_type'=>'Full-Stack Web Application','role'=>'Software Developer',
     'features'=>[
      ['id'=>1,'title'=>'Authenticated learning workspace','description'=>'Student registration, login and role-aware navigation.','icon'=>'dashboard'],
      ['id'=>2,'title'=>'Timed quiz engine','description'=>'Five questions per attempt, randomized options, three difficulty levels, server-side scoring and one-use lifelines.','icon'=>'booking'],
      ['id'=>3,'title'=>'Question authoring','description'=>'Staff can create, edit, review and publish questions. Teachers manage their own questions.','icon'=>'database'],
      ['id'=>4,'title'=>'Performance insights','description'=>'Attempt history, answer reviews, best scores, progression chart and masked leaderboard.','icon'=>'chart'],
      ['id'=>5,'title'=>'Optional AI drafting','description'=>'Gemini can propose a structured question for staff review; a valid API key/model is required and live calls are not yet verified.','icon'=>'layers'],
     ],
     'architecture'=>[
      ['id'=>1,'title'=>'Presentation layer','description'=>'Blade public pages and a typed React workspace.','technologies'=>['Blade','React','TypeScript','CSS']],
      ['id'=>2,'title'=>'Application layer','description'=>'Session-authenticated Laravel endpoints, validation and role/ownership checks.','technologies'=>['Laravel','PHP']],
      ['id'=>3,'title'=>'Assessment logic','description'=>'Snapshot-based scoring, randomized choices, server-enforced expiry and transactional answer mutations.','technologies'=>['PHP','Laravel DB']],
      ['id'=>4,'title'=>'Persistence','description'=>'Relational users, questions and attempt records with protected answer snapshots.','technologies'=>['MySQL','Migrations']],
     ],
     'database_entities'=>['Users','Questions','Attempts'],
     'design_patterns'=>['Model-View-Controller','Domain scoring service','Reusable React components','Transactional application logic'],
     'challenges'=>[['id'=>1,'challenge'=>'Prevent trusting client-supplied scores','solution'=>'Score from server-stored snapshots and answers; correct options are not included in active attempt responses.'],['id'=>2,'challenge'=>'Question changes during attempts','solution'=>'Store a versioned-in-place snapshot per attempt, independent of subsequent question edits.']],
     'security_practices'=>['Session regeneration at login','CSRF middleware','Server-side validation','Staff and attempt ownership checks','Server-side timer and scoring','Synthetic-data screenshots','Production security review pending'],
     'learning_outcomes'=>['Laravel session authentication','React and TypeScript interfaces','MySQL schema modeling','Assessment state and concurrency','AI-assisted authoring with manual review','Automated verification'],
    ]);
    // Replace only this card’s gallery associations. Original media files remain intact and are backed up by reference.
    $keep=array_column(array_values($urls),'url');$project->images()->whereNotIn('image',$keep)->delete();
    $order=0;foreach($urls as $filename=>$asset){if($filename==='01-home.webp')continue;$project->images()->updateOrCreate(['image'=>$asset['url']],['caption'=>$asset['caption'],'sort_order'=>++$order]);}
   });
  }catch(\Throwable $e){foreach($created as $path)if(!PortfolioMedia::where('path',$path)->exists())$disk->delete($path);throw $e;}
  $this->command?->info('Quizora AI replaced the original quiz portfolio card. Same project ID and slug; cover + 3 gallery images imported. Original entry backed up locally. HMS and Car Rental were not modified.');
 }
}
