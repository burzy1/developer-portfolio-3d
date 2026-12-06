<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PortfolioContent;
use App\Services\PortfolioContentSchema;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PortfolioContentController extends Controller
{
    private function query(string $kind)
    {
        abort_unless(in_array($kind,PortfolioContentSchema::KINDS,true),404);
        return PortfolioContent::query()->where('kind',$kind);
    }
    private function serialize(PortfolioContent $record): array
    {
        $data=$record->data;
        $field=PortfolioContentSchema::PROJECT_FIELDS[$record->kind]??null;
        if($field){
            $slugs=$record->projects()->pluck('projects.slug')->all();
            $data[$field]=$field==='relatedProjectSlug'?($slugs[0]??null):$slugs;
        }
        return [...$record->toArray(),'data'=>$data];
    }
    private function json(array $data,int $status=200)
    {
        return response()->json($data,$status)->header('Cache-Control','private, no-store');
    }
    public function index(Request $request,string $kind)
    {
        $filter=$request->validate(['is_active'=>'nullable|boolean','search'=>'nullable|string|max:100','trash'=>'nullable|boolean']);
        $query=$this->query($kind);
        if($request->boolean('trash')) $query->onlyTrashed();
        if(isset($filter['is_active'])) $query->where('is_active',$filter['is_active']);
        if(!empty($filter['search'])) $query->where(function($q)use($filter){$s='%'.$filter['search'].'%';$q->where('key','like',$s)->orWhere('data->title','like',$s)->orWhere('data->question','like',$s);});
        return $this->json(['records'=>$query->orderBy('sort_order')->orderBy('id')->paginate(20)->withQueryString()->through(fn($r)=>$this->serialize($r))]);
    }
    public function show(string $kind,int $id)
    {
        return $this->json(['record'=>$this->serialize($this->query($kind)->findOrFail($id))]);
    }
    public function store(Request $request,string $kind,PortfolioContentSchema $schema)
    {
        $this->query($kind);
        $input=$schema->validate($kind,$request->all());
        $key=in_array($kind,PortfolioContentSchema::SINGLETONS,true)?'default':($input['data']['slug']??(string)Str::uuid());
        if(PortfolioContent::withTrashed()->where('kind',$kind)->where('key',$key)->exists()) throw ValidationException::withMessages(['data.slug'=>'This record already exists. Update or restore it instead.']);
        $record=DB::transaction(function()use($kind,$key,$input,$schema){$record=PortfolioContent::create([...$input,'kind'=>$kind,'key'=>$key]);$schema->syncProjects($record);return $record;});
        return $this->json(['record'=>$this->serialize($record)],201);
    }
    public function update(Request $request,string $kind,int $id,PortfolioContentSchema $schema)
    {
        $record=$this->query($kind)->findOrFail($id);
        $input=$schema->validate($kind,$request->all());
        $key=$input['data']['slug']??$record->key;
        if(PortfolioContent::withTrashed()->where('kind',$kind)->where('key',$key)->where('id','!=',$id)->exists()) throw ValidationException::withMessages(['data.slug'=>'This slug is already in use.']);
        DB::transaction(function()use($record,$input,$key,$schema){$record->update([...$input,'key'=>$key]);$schema->syncProjects($record);});
        return $this->json(['record'=>$this->serialize($record->fresh())]);
    }
    public function destroy(string $kind,int $id)
    {
        $this->query($kind)->findOrFail($id)->delete();
        return $this->json(['message'=>'Moved to recycle bin.']);
    }
    public function restore(string $kind,int $id)
    {
        $record=$this->query($kind)->onlyTrashed()->findOrFail($id);
        $record->is_active=false;$record->restore();
        return $this->json(['record'=>$this->serialize($record)]);
    }
}
