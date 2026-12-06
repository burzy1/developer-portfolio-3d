<?php
namespace Database\Seeders;
use App\Models\Project;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\{DB,Storage};
final class QuizoraFinalMetadataSeeder extends Seeder {
 public function run():void {
  if(DB::connection()->getDatabaseName()!=='developer_portfolio')throw new \RuntimeException('Wrong database.');
  DB::transaction(function(){
   $p=Project::where('slug','advanced-javascript-quiz-app')->lockForUpdate()->firstOrFail();
   if($p->title!=='Quizora AI — Intelligent Learning & Assessment')throw new \RuntimeException('Unexpected project title; no change.');
   $backup='portfolio-import-backups/quizora-final-metadata-'.$p->id.'.json';$disk=Storage::disk('local');
   if(!$disk->exists($backup)&&!$disk->put($backup,json_encode(['project'=>$p->getAttributes(),'case_study'=>$p->caseStudy()->first()?->getAttributes()],JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR)))throw new \RuntimeException('Backup failed.');
   $p->update(['description'=>'Full-stack learning and assessment platform with separate student, teacher and administrator workspaces, scheduled exams, server-side scoring, question management, learning analytics and optional Gemini assistance. Release candidate; deployment verification pending.']);
   $case=$p->caseStudy()->firstOrFail();
   $case->update(['overview'=>'Quizora AI is the full-stack successor to my original JavaScript quiz. It uses authenticated Laravel endpoints, a React/TypeScript workspace and MySQL. Staff previews do not affect student scores. Optional AI assists with practice explanations and teacher-reviewed question drafts. Existing showcase images depict the V1 interface with synthetic data; newer interface screenshots and live deployment are pending.']);
  });$this->command?->info('Quizora metadata updated; existing images, project ID, slug, URLs and status preserved.');
 }
}
