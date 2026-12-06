<?php
namespace App\Http\Controllers\Portfolio;

use App\Http\Controllers\Controller;
use App\Models\ContactInquiry;
use App\Services\PortfolioContentService;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ContactInquiryController extends Controller
{
    public function store(Request $request,PortfolioContentService $service)
    {
        abort_unless($service->settings()['contactEnabled']??false,503,'Contact submissions are currently unavailable.');
        $data=$request->validate([
            'inquiryType'=>'required|in:general,project',
            'name'=>'required|string|min:2|max:100',
            'email'=>'required|string|email:rfc|max:255',
            'company'=>'nullable|string|max:100',
            'phone'=>['nullable','string','regex:/^[+\d\s()\-]{7,25}$/'],
            'service'=>'nullable|string|max:191',
            'budget'=>'nullable|string|max:100',
            'timeline'=>'nullable|string|max:100',
            'subject'=>'required|string|min:5|max:150',
            'message'=>'required|string|min:20|max:2000',
            'consent'=>'required|accepted',
        ]);
        if($data['inquiryType']==='project'){
            $slug=$data['service']??null;
            if($slug!=='other' && (!$slug || !$service->publicQuery('services')->where('key',$slug)->exists())) throw ValidationException::withMessages(['service'=>'Choose an available service or Other.']);
        } else {
            $data['service']=$data['budget']=$data['timeline']=null;
        }
        $data['inquiry_type']=$data['inquiryType'];
        $data['consented_at']=now();
        unset($data['inquiryType'],$data['consent']);
        ContactInquiry::create($data);
        return response()->json(['message'=>'Your inquiry has been received. Thank you for getting in touch.'],201);
    }
}
