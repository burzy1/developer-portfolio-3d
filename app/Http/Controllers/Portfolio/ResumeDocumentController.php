<?php
namespace App\Http\Controllers\Portfolio;
use App\Http\Controllers\Controller;
use App\Services\PortfolioContentService;
class ResumeDocumentController extends Controller
{
    public function __invoke(PortfolioContentService $service)
    {
        abort_unless(($service->settings()['resumeUrl']??null)==='/documents/Burhan_Ahmad_CV.pdf',404);
        $path=database_path('data/assets/Burhan_Ahmad_CV.pdf');
        abort_unless(is_file($path),404);
        return response()->download($path,'Burhan_Ahmad_CV.pdf',['Content-Type'=>'application/pdf','X-Content-Type-Options'=>'nosniff','Cache-Control'=>'private, no-store','Content-Security-Policy'=>"default-src 'none'; sandbox"]);
    }
}
