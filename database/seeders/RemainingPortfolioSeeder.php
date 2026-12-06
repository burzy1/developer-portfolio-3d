<?php
namespace Database\Seeders;

use App\Models\PortfolioContent;
use App\Services\PortfolioContentSchema;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class RemainingPortfolioSeeder extends Seeder
{
    public function run(): void
    {
        $source=json_decode(File::get(database_path('data/remaining-content.json')),true,512,JSON_THROW_ON_ERROR);
        $map=['experience'=>'portfolioExperience','achievements'=>'portfolioAchievements','services'=>'portfolioServices','process'=>'developmentProcess','faqs'=>'serviceFAQs','resume'=>'portfolioResume','blog'=>'portfolioBlogPosts','about'=>'portfolioAbout','philosophy'=>'portfolioPhilosophy','competencies'=>'technicalCompetencies','learning'=>'learningRoadmap','opportunities'=>'contactOpportunities'];
        $schema=app(PortfolioContentSchema::class);
        DB::transaction(function() use($source,$map,$schema){
            foreach($map as $kind=>$name){
                $rows=in_array($kind,PortfolioContentSchema::SINGLETONS,true) ? [$source[$name]] : $source[$name];
                foreach($rows as $index=>$data){
                    if(is_string($data)) $data=['title'=>$data];
                    $key=in_array($kind,PortfolioContentSchema::SINGLETONS,true) ? 'default' : ($data['slug'] ?? 'legacy-'.($data['id']??($index+1)));
                    $active=($kind!=='blog' || ($data['status']==='published' && !$data['isPlaceholder'])) && !($data['isPlaceholder']??false);
                    unset($data['id']);
                    if($kind!=='blog') unset($data['isPlaceholder']);
                    // Import existing authored records verbatim; validate future admin changes.
                    $record=PortfolioContent::withTrashed()->firstOrCreate(['kind'=>$kind,'key'=>$key],['data'=>$data,'is_active'=>$active,'sort_order'=>$index+1]);
                    if($record->wasRecentlyCreated) $schema->syncProjects($record);
                }
            }
            PortfolioContent::withTrashed()->firstOrCreate(['kind'=>'settings','key'=>'default'],['data'=>['siteName'=>'Burhan.dev','availability'=>'unavailable','contactEnabled'=>true,'resumeUrl'=>'/documents/Burhan_Ahmad_CV.pdf'],'is_active'=>true,'sort_order'=>0]);
        });
    }
}
