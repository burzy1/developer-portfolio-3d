<?php
namespace App\Http\Middleware;

use App\Services\PortfolioSeo;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PortfolioResponseProtection
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        $headers = $response->headers;
        foreach (['X-Content-Type-Options'=>'nosniff','X-Frame-Options'=>'DENY','Referrer-Policy'=>'strict-origin-when-cross-origin','Permissions-Policy'=>'camera=(), microphone=(), geolocation=()'] as $key=>$value) {
            if (!$headers->has($key)) $headers->set($key,$value);
        }
        $route = $request->route()?->getName();
        $public = isset(PortfolioSeo::PAGES[$route]) || in_array($route,['portfolio.projects.show','portfolio.blog.show'],true);
        if (!app(PortfolioSeo::class)->enabled() || !$public || !$response->isSuccessful()) $headers->set('X-Robots-Tag','noindex, nofollow');
        // Keep personalized Inertia props and private resources out of shared caches.
        $headers->set('Cache-Control','private, no-store');
        if (app()->isProduction() && $request->isSecure() && config('portfolio_production.hsts')) $headers->set('Strict-Transport-Security','max-age=31536000');
        // Observe compatibility before enforcing script policy; never replace the strict media CSP.
        if (config('portfolio_production.csp_report_only') && !$headers->has('Content-Security-Policy') && str_contains((string)$headers->get('Content-Type'),'text/html')) {
            $headers->set('Content-Security-Policy-Report-Only',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
        }
        return $response;
    }
}
