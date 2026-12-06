<?php
use App\Services\PortfolioSeo;
use Illuminate\Support\Facades\Route;

Route::get('/robots.txt', function (PortfolioSeo $seo) {
    $body = $seo->enabled()
        ? "User-agent: *\nDisallow: /admin/\nDisallow: /dashboard\nDisallow: /settings\nDisallow: /login\nDisallow: /register\nDisallow: /portfolio-tools/\nSitemap: ".$seo->origin()."/sitemap.xml\n"
        : "User-agent: *\nDisallow: /\n";
    return response($body,200,['Content-Type'=>'text/plain; charset=UTF-8']);
})->name('portfolio.robots');

Route::get('/sitemap.xml', function (PortfolioSeo $seo) {
    abort_unless($seo->enabled(),404);
    $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach ($seo->urls() as $url) $xml .= '<url><loc>'.htmlspecialchars($url, ENT_XML1 | ENT_QUOTES, 'UTF-8').'</loc></url>';
    return response($xml.'</urlset>',200,['Content-Type'=>'application/xml; charset=UTF-8']);
})->name('portfolio.sitemap');
