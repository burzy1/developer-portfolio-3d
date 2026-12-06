<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PortfolioMedia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PortfolioMediaController extends Controller
{
    private function json(array $data,int $status=200) { return response()->json($data,$status)->header('Cache-Control','private, no-store'); }
    private function item(PortfolioMedia $media): array { return [...$media->toArray(),'url'=>route('portfolio.media.show',['media'=>$media->id],false)]; }
    public function index()
    {
        return $this->json(['media'=>PortfolioMedia::latest()->paginate(20)->through(fn($media)=>$this->item($media))]);
    }
    public function store(Request $request)
    {
        $validated=$request->validate(['file'=>['required','file','max:10240','mimes:jpg,jpeg,png,webp,pdf'],'is_public'=>'sometimes|boolean']);
        $file=$validated['file'];
        $mime=$file->getMimeType();
        $extensions=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','application/pdf'=>'pdf'];
        if(!isset($extensions[$mime])) throw ValidationException::withMessages(['file'=>'Only JPEG, PNG, WebP and PDF files are allowed.']);
        if(str_starts_with($mime,'image/')){
            $dimensions=@getimagesize($file->getRealPath());
            if(!$dimensions || ($dimensions['mime']??null)!==$mime || $dimensions[0]*$dimensions[1]>40000000) throw ValidationException::withMessages(['file'=>'Invalid image or image exceeds 40 megapixels.']);
        }
        if($mime==='application/pdf' && file_get_contents($file->getRealPath(),false,null,0,5)!=='%PDF-') throw ValidationException::withMessages(['file'=>'Invalid PDF header.']);
        $path=$file->storeAs('portfolio-media',Str::uuid().'.'.$extensions[$mime],'local');
        abort_unless(is_string($path),500,'Unable to store file.');
        try {
            $media=PortfolioMedia::create(['path'=>$path,'original_name'=>Str::limit(basename(str_replace('\\','/',$file->getClientOriginalName())),200,''),'mime_type'=>$mime,'size'=>$file->getSize(),'is_public'=>$request->boolean('is_public'),'uploaded_by'=>$request->user()->id]);
        } catch(\Throwable $error){Storage::disk('local')->delete($path);throw $error;}
        return $this->json(['media'=>$this->item($media)],201);
    }
    public function show(PortfolioMedia $media){return $this->json(['media'=>$this->item($media)]);}
    public function update(Request $request,PortfolioMedia $media)
    {
        $media->update($request->validate(['is_public'=>'required|boolean']));
        app(\App\Services\PortfolioProfileService::class)->clearCache();
        return $this->json(['media'=>$this->item($media->fresh())]);
    }
    public function destroy(PortfolioMedia $media)
    {
        // Avoid broken public references; unpublish first. References resolve safely to null/404.
        abort_if($media->is_public,409,'Unpublish this file before deleting it.');
        if(Storage::disk('local')->exists($media->path)) abort_unless(Storage::disk('local')->delete($media->path),500,'Unable to delete file.');
        $media->delete();
        return $this->json(['message'=>'Media removed.']);
    }
}
