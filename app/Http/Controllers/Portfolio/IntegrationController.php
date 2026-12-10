<?php
namespace App\Http\Controllers\Portfolio;
use App\Services\{PortfolioKnowledge,PortfolioGemini,PortfolioGithub,PortfolioMetrics};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
class IntegrationController {
    private const HEALTH='portfolio.phase6.gemini.health';
    public function ask(
        Request $request,
        PortfolioKnowledge $knowledge,
        \App\Services\PublishedProjectEvidence $evidence,
        \App\Services\PortfolioAssistantReplies $replies,
        PortfolioMetrics $metrics,
    ) {
        $data = $request->validate([
            'question' => 'required|string|min:2|max:500',
            'previous_question' => 'nullable|string|max:1000',
        ]);
        $question = trim($data['question']);
        $previous = $data['previous_question'] ?? null;
        $metrics->record('assistant_request');

        if (($greeting = $knowledge->greeting($question)) !== null) {
            return response()->json($replies->response($greeting, mode: 'conversation'));
        }

        if ($replies->isStartingPoint($question)) {
            return response()->json($replies->startingPoint($previous, $knowledge, $evidence));
        }

        $resolved = $knowledge->resolve($question, $previous);
        if (($answer = $evidence->answer($resolved)) !== null) {
            return response()->json($answer);
        }

        $matches = $knowledge->search($question, $knowledge->entries(), $previous);
        return response()->json($replies->response(
            $knowledge->local($matches),
            $replies->sources($matches),
            $matches ? $resolved : null,
        ));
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
