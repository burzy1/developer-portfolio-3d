<?php
namespace App\Http\Controllers\Portfolio;

use App\Http\Controllers\Controller;
use App\Models\PortfolioMedia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PortfolioMediaController extends Controller
{
    public function show(Request $request,PortfolioMedia $media)
    {
        $admin=$request->user();
        abort_unless($media->is_public || ($admin && $admin->isAdmin() && $admin->hasVerifiedEmail()),404);
        abort_unless(Storage::disk('local')->exists($media->path),404);
        $headers=['Content-Type'=>$media->mime_type,'X-Content-Type-Options'=>'nosniff','Content-Security-Policy'=>"default-src 'none'; sandbox",'Cache-Control'=>'private, no-store'];
        // Never render arbitrary uploaded PDFs inline under the application origin.
        return $media->mime_type==='application/pdf'
            ? Storage::disk('local')->download($media->path,'document.pdf',$headers)
            : Storage::disk('local')->response($media->path,null,$headers,'inline');
    }
}
