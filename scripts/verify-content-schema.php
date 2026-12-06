<?php
/** Validates imported content structure without a database. Relationship existence is tested by PHPUnit. */
use App\Services\PortfolioContentSchema;
use Illuminate\Contracts\Console\Kernel;
require __DIR__.'/../vendor/autoload.php';
$app=require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$source=json_decode(file_get_contents(__DIR__.'/../database/data/remaining-content.json'),true,512,JSON_THROW_ON_ERROR);
$map=['experience'=>'portfolioExperience','achievements'=>'portfolioAchievements','services'=>'portfolioServices','process'=>'developmentProcess','faqs'=>'serviceFAQs','resume'=>'portfolioResume','blog'=>'portfolioBlogPosts','about'=>'portfolioAbout','philosophy'=>'portfolioPhilosophy','competencies'=>'technicalCompetencies','learning'=>'learningRoadmap','opportunities'=>'contactOpportunities'];
$schema=app(PortfolioContentSchema::class);
$count=0;$failures=0;
foreach($map as $kind=>$key){
    $records=in_array($kind,PortfolioContentSchema::SINGLETONS,true)?[$source[$key]]:$source[$key];
    foreach($records as $index=>$data){
        if(is_string($data))$data=['title'=>$data];
        unset($data['id']);if($kind!=='blog')unset($data['isPlaceholder']);
        // Only structural validation here. Database-backed related project rules run in the feature suite.
        foreach(['relatedProjectSlugs','featuredProjectSlugs'] as $field)if(array_key_exists($field,$data))$data[$field]=[];
        if(array_key_exists('relatedProjectSlug',$data))$data['relatedProjectSlug']=null;
        try{$schema->validate($kind,['data'=>$data,'is_active'=>true,'sort_order'=>$index]);$count++;}
        catch(\Illuminate\Validation\ValidationException $e){echo "FAIL {$kind} #".($index+1).': '.json_encode($e->errors()).PHP_EOL;$failures++;}
    }
}
try{$schema->validate('settings',['data'=>['siteName'=>'Portfolio','availability'=>'unavailable','contactEnabled'=>true,'resumeUrl'=>'/documents/Burhan_Ahmad_CV.pdf'],'is_active'=>true,'sort_order'=>0]);$count++;}catch(\Illuminate\Validation\ValidationException $e){echo json_encode($e->errors()).PHP_EOL;$failures++;}
echo "Validated {$count} records; {$failures} failures. Relationship and media database checks excluded from this script.".PHP_EOL;
exit($failures?1:0);
