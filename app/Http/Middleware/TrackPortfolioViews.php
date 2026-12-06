<?php
namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
use App\Services\PortfolioMetrics;
class TrackPortfolioViews {
    public function handle(Request $request, Closure $next) {
        $response=$next($request);
        $name=$request->route()?->getName();
        $allowed=['home','portfolio.about','portfolio.skills','portfolio.projects','portfolio.projects.show','portfolio.certifications','portfolio.education','portfolio.experience','portfolio.achievements','portfolio.services','portfolio.resume','portfolio.blog','portfolio.blog.show','portfolio.contact','portfolio.insights'];
        if ($request->isMethod('GET') && $response->getStatusCode()===200 && in_array($name,$allowed,true) && !$request->headers->has('Purpose') && !$request->headers->has('Sec-Purpose') && !$request->headers->has('X-Inertia-Prefetch')) {
            $dimension=$name;
            if ($name==='portfolio.projects.show') $dimension.=':'.(string)$request->route('slug');
            app(PortfolioMetrics::class)->record('page_view',$dimension);
        }
        return $response;
    }
}
