<?php
namespace App\Http\Controllers\Portfolio;
use App\Http\Controllers\Controller;
use App\Services\PortfolioContentService;
use Inertia\Inertia;
class BlogController extends Controller
{
    public function show(string $slug,PortfolioContentService $service)
    {
        return Inertia::render('portfolio/blog-details',['slug'=>$slug,'post'=>$service->publicBlog($slug)]);
    }
}
