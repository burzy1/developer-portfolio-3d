<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactInquiry;
use Illuminate\Http\Request;

class ContactInquiryController extends Controller
{
    private function json(array $data) { return response()->json($data)->header('Cache-Control','private, no-store'); }
    public function index(Request $request)
    {
        $filters=$request->validate(['status'=>'nullable|in:new,read,replied,archived','search'=>'nullable|string|max:100']);
        $query=ContactInquiry::query();
        if(!empty($filters['status'])) $query->where('status',$filters['status']);
        if(!empty($filters['search'])) $query->where(function($q)use($filters){$s='%'.$filters['search'].'%';$q->where('name','like',$s)->orWhere('email','like',$s)->orWhere('subject','like',$s);});
        return $this->json(['inquiries'=>$query->latest('id')->paginate(20)->withQueryString()]);
    }
    public function show(ContactInquiry $inquiry) { return $this->json(['inquiry'=>$inquiry]); }
    public function update(Request $request,ContactInquiry $inquiry)
    {
        $inquiry->update($request->validate(['status'=>'required|in:new,read,replied,archived']));
        return $this->json(['inquiry'=>$inquiry->fresh()]);
    }
    public function destroy(ContactInquiry $inquiry)
    {
        $inquiry->delete();
        return $this->json(['message'=>'Inquiry permanently deleted.']);
    }
}
