<?php
namespace App\Http\Controllers\Portfolio;
use App\Services\{PortfolioKnowledge,PortfolioGemini,PortfolioGithub,PortfolioMetrics};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Cache,RateLimiter};
use Inertia\Inertia;
class IntegrationController {
    private const HEALTH='portfolio.phase6.gemini.health';
    public function ask(Request $request,PortfolioKnowledge $knowledge,PortfolioGemini $gemini,PortfolioMetrics $metrics){
        $data=$request->validate(['question'=>'required|string|min:2|max:500','use_ai'=>'sometimes|boolean','previous_question'=>'nullable|string|max:1000']);
        $question=trim($data['question']);
        // Explicit case-study requests use exact, public database evidence only.
        $evidence = app(\App\Services\PublishedProjectEvidence::class)->answer($question);
        if ($evidence !== null) {
            $metrics->record('assistant_request');
            return response()->json($evidence);
        }
        $resolved=$knowledge->resolve($question,$data['previous_question']??null);
        $greeting=$knowledge->greeting($question);
        $matches=$greeting?[]:$knowledge->search($question,$knowledge->entries(),$data['previous_question']??null);
        $metrics->record('assistant_request'); $answer=null; $reason=null;
        if(!$greeting && ($data['use_ai']??false)){
            if(!$matches)$reason='no_matching_content';
            elseif(!$gemini->available())$reason='not_configured';
            else {
                // Do not forward the entire conversation or any private database fields.
                $answer=RateLimiter::attempt('portfolio-gemini-global-daily',(int)config('portfolio_integrations.gemini_daily_limit',30),fn()=>$gemini->answer($resolved,array_slice($matches,0,12))??'',86400);
                $reason=$answer===false?'daily_limit':($answer===''?$gemini->failure:null);
                $answer=is_string($answer)&&$answer!==''?$answer:null;
                $metrics->record($answer?'gemini_success':'gemini_fallback');
                if($answer)Cache::put(self::HEALTH,['ok'=>true,'checkedAt'=>now()->toIso8601String(),'message'=>'Gemini generated a public assistant response.'],86400);
            }
        }
        return response()->json(['answer'=>$greeting??$answer??$knowledge->local($matches),'mode'=>$greeting?'conversation':($answer?'gemini':'local'),'fallback_reason'=>$reason,'context'=>$matches?mb_substr($resolved,0,1000):null,'sources'=>array_map(fn($e)=>['title'=>$e['title'],'url'=>$e['url'],'type'=>$e['type'],'technologies'=>$e['type']==='project'?($e['technologies']??''):null],array_slice($matches,0,12))]);
    }
    public function github(PortfolioGithub $github){return response()->json($github->snapshot());}
    public function admin(PortfolioMetrics $metrics,PortfolioGemini $gemini,PortfolioGithub $github){
        return Inertia::render('admin/integrations',['metrics'=>$metrics->snapshot(),'aiConfigured'=>$gemini->available(),'analyticsEnabled'=>(bool)config('portfolio_integrations.analytics_enabled'),'github'=>$github->snapshot(),'geminiHealth'=>Cache::get(self::HEALTH)]);
    }
    public function testGemini(PortfolioGemini $gemini){
        $answer=$gemini->answer('Confirm this software developer portfolio connection test is ready.',[['title'=>'Connection test','type'=>'diagnostic','text'=>'The connection test is ready.']]);
        $result=['ok'=>$answer!==null,'checkedAt'=>now()->toIso8601String(),'message'=>$answer!==null?'Gemini returned a response.':'Gemini unavailable ('.$gemini->failure.'). Check configuration or quota.'];
        Cache::put(self::HEALTH,$result,86400);
        return response()->json($result);
    }
    public function refreshGithub(PortfolioGithub $github){return response()->json($github->snapshot(true));}
}
