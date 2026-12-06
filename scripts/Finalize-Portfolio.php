<?php
// Run from the DeveloperPortfolio root. Preview is read-only; --apply is explicit.
use App\Models\{Project,PortfolioMedia,PortfolioContent,Certification,Education};
use Illuminate\Support\Facades\{DB,Storage};
$root=getcwd();
if (!is_file($root.'/artisan') || !is_file($root.'/vendor/autoload.php')) { fwrite(STDERR,"Run from DeveloperPortfolio root.\n"); exit(1); }
require $root.'/vendor/autoload.php';
$app=require $root.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!$app->environment('local') || DB::connection()->getDatabaseName()!=='developer_portfolio') { fwrite(STDERR,"Refusing non-local or unexpected database.\n"); exit(1); }
if (count($argv)>2 || (isset($argv[1]) && $argv[1]!=='--apply')) { fwrite(STDERR,"Usage: php scripts/Finalize-Portfolio.php [--apply]\n"); exit(1); }
$apply=isset($argv[1]);
$spec=[
 'prestige-exotic-car-rental'=>[1,12, 'Local showcase: booking, administration and Gemini-assisted vehicle discovery. Automated checks have been run; live hosting and final deployment verification remain pending.'],
 'medivora-hms'=>[15,11,'Local showcase with synthetic records and role-scoped hospital operations. Automated tests have been run; this is not a clinically validated production healthcare system.'],
 'advanced-javascript-quiz-app'=>[3,5,'Local showcase of role-scoped assessments and optional Gemini assistance. Automated tests have been run; deployment and extended role testing remain pending.'],
 'gradebook-service'=>[4,6,'Local showcase of weighted assessment and credit-weighted GPA workflows. The grading scale is illustrative, not an official university policy. Initial GitHub CI passed; production verification remains pending.'],
 'hotel-room-management-system'=>[5,6,'Local showcase of booking and housekeeping workflows; 16 automated tests and 71 assertions passed. Payments are offline records, not a live payment gateway.'],
 'student-management-system'=>[6,7,'Local showcase of admissions, attendance, timetables and offline fee records. Engineering Quality CI passed and version 1.0.0 was released.'],
 'qr-code-generator'=>[14,5,'Local browser-based QR studio. GitHub CI passed, version 1.0.0 was released, and the PNG export and image decoding showcase was verified. Camera hardware testing remains pending.'],
];
$errors=[];$warnings=[];$mediaSeen=[];
$checkImage=function($url,$label)use(&$errors,&$mediaSeen){
 if (!is_string($url)||!preg_match('#^/media/([0-9a-f-]{36})$#D',$url,$m)){ $errors[]="$label: missing or unexpected media reference";return; }
 $media=PortfolioMedia::find($m[1]);
 if (!$media || !$media->is_public || !in_array($media->mime_type,['image/jpeg','image/png','image/webp'],true)){ $errors[]="$label: missing public image record";return; }
 $disk=Storage::disk('local');
 if (!$disk->exists($media->path)){ $errors[]="$label: underlying image missing";return; }
 $size=$disk->size($media->path);$info=@getimagesize($disk->path($media->path));
 if (!$size || !$info || ($info['mime']??null)!==$media->mime_type){ $errors[]="$label: invalid image or MIME mismatch";return; }
 if ($size!==$media->size) $errors[]="$label: file size differs from media record";
 $mediaSeen[$m[1]]=true;
};
$work=function()use($spec,$apply,$checkImage,&$errors,&$warnings,&$mediaSeen){
 $query=Project::published()->with(['images','caseStudy','category','technologies']);
 if($apply)$query->lockForUpdate();
 $projects=$query->get();
 if($projects->count()!==7 || array_diff($projects->pluck('slug')->all(),array_keys($spec)))$errors[]='Unexpected published project inventory; no changes permitted.';
 $changes=[];$total=0;
 foreach($spec as $slug=>[$id,$count,$note]){
  $p=$projects->firstWhere('slug',$slug);
  if(!$p || $p->id!==$id){$errors[]="Missing expected project: $slug";continue;}
  if(!$p->category || $p->caseStudy()->count()!==1){$errors[]="$slug: missing category or unique case study";continue;}
  if($p->images->count()!==$count)$warnings[]="$slug: gallery count changed from $count to ".$p->images->count();
  $checkImage($p->image,"$slug cover");$total++;
  foreach($p->images as $im){$checkImage($im->image,"$slug gallery $im->id");$total++;}
  $s=$p->caseStudy;$overview=trim((string)$s->overview);
  if(!$overview || !$s->problem_statement || !$s->proposed_solution || empty($s->features) || empty($s->architecture))$errors[]="$slug: incomplete case study";
  // Only append a documented scope note, never overwrite a custom study.
  $new=str_contains($overview,$note)?$overview:$overview."\n\n".$note;
  if($new!==$s->overview)$changes[]=[$s,$new];
  echo "$p->title | cover + ".$p->images->count()." gallery | case study present | $p->development_status\n";
  if(!$p->github_url)$warnings[]="$slug: no public repository link (private source may be intentional)";
 }
 echo "\nImage associations checked: $total; unique media records: ".count($mediaSeen)."\n";
 foreach(Certification::active()->ordered()->get() as $c) if(!$c->image||!$c->credential_url) $warnings[]="Certificate evidence review: $c->title";
 foreach(Education::active()->ordered()->get() as $e) echo "Education: $e->qualification | $e->result_obtained / $e->result_total (unchanged)\n";
 $drafts=PortfolioContent::where('kind','blog')->get();
 foreach($drafts as $b) if(empty($b->data['content']))$warnings[]="Empty blog: $b->key";
 echo 'Blog records: '.$drafts->count()." (publication unchanged)\n";
 foreach($warnings as $w)echo "REVIEW: $w\n";
 foreach($errors as $e)echo "FAIL: $e\n";
 if($errors)throw new RuntimeException('Audit failed. No content changes applied.');
 echo 'Case study scope notes to update: '.count($changes)."\n";
 if(!$apply){echo "Preview passed. No database changes.\n";return;}
 if(!$changes){echo "No changes required.\n";return;}
 $backup='portfolio-finalization-backups/case-studies-'.gmdate('Ymd-His').'-'.bin2hex(random_bytes(5)).'.json';
 $rows=array_map(fn($pair)=>$pair[0]->getAttributes(),$changes);
 if(!Storage::disk('local')->put($backup,json_encode($rows,JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE)))throw new RuntimeException('Backup failed.');
 foreach($changes as [$s,$new]){$s->overview=$new;$s->saveOrFail();}
 echo "Updated ".count($changes)." case study scope notes. Backup: $backup\n";
};
try{if($apply)DB::transaction($work);else $work();}catch(Throwable $e){fwrite(STDERR,$e->getMessage()."\n");exit(1);}
