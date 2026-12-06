<?php
namespace Tests\Feature;

use App\Services\PortfolioSeo;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class PortfolioProductionTest extends TestCase
{
    public function test_local_robots_blocks_indexing(): void
    {
        config(['portfolio_production.indexing'=>true,'portfolio_production.origin'=>'https://portfolio.example.org']);
        $this->get('/robots.txt')->assertOk()->assertSee('Disallow: /')->assertHeader('X-Robots-Tag','noindex, nofollow');
        $this->assertFalse(app(PortfolioSeo::class)->enabled());
    }
    public function test_response_protection_preserves_private_cache_and_existing_media_policy(): void
    {
        Route::middleware(\App\Http\Middleware\PortfolioResponseProtection::class)->get('/phase7-test',fn()=>response('test',200,['Content-Security-Policy'=>"default-src 'none'; sandbox"]));
        $r=$this->get('/phase7-test')->assertOk()->assertHeader('X-Content-Type-Options','nosniff')->assertHeader('X-Frame-Options','DENY')->assertHeader('Content-Security-Policy',"default-src 'none'; sandbox");
        $this->assertStringContainsString('no-store',$r->headers->get('Cache-Control'));
        $this->assertFalse($r->headers->has('Strict-Transport-Security'));
    }
    public function test_origin_rejects_local_or_malformed_values(): void
    {
        foreach (['http://portfolio.example.org','https://localhost','https://127.0.0.1','https://portfolio.example.org/path','https://a@portfolio.example.org'] as $origin) {
            config(['portfolio_production.origin'=>$origin]);
            $this->assertNull(app(PortfolioSeo::class)->origin());
        }
    }
}
