<?php

namespace App\Services;

use App\Models\PortfolioContent;
use App\Models\PortfolioMedia;
use App\Models\Project;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Explicit allowlist for each content type; no arbitrary JSON is accepted. */
class PortfolioContentSchema
{
    public const KINDS = ['experience','achievements','services','process','faqs','resume','blog','settings','about','philosophy','competencies','learning','opportunities'];
    public const SINGLETONS = ['resume','settings','about'];
    public const PROJECT_FIELDS = ['experience'=>'relatedProjectSlugs','achievements'=>'relatedProjectSlug','services'=>'relatedProjectSlugs','resume'=>'featuredProjectSlugs','blog'=>'relatedProjectSlugs'];

    public function rules(string $kind): array
    {
        $text = ['required','string','max:10000'];
        $short = ['required','string','max:255'];
        $nullable = ['present','nullable','string','max:255'];
        $month = ['present','nullable','date_format:Y-m'];
        $url = ['present','nullable','url:http,https','max:2048'];
        $media = ['present','nullable','string','max:255',PublicMedia::imageRule()];
        $array = ['present','array','max:100'];
        $item = ['required','string','max:5000'];
        $links = ['present','array','max:100'];
        $link = ['required','string','distinct',Rule::exists('projects','slug')->whereNull('deleted_at')];
        $slug = ['required','string','max:191','regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'];
        return match ($kind) {
            'experience' => ['title'=>$short,'organization'=>$short,'organizationLogo'=>$media,'organizationUrl'=>$url,'type'=>['required',Rule::in(['full-time','part-time','internship','freelance','independent','academic','volunteer'])],'status'=>['required',Rule::in(['ongoing','completed','unspecified'])],'location'=>$nullable,'locationType'=>['present','nullable',Rule::in(['remote','on-site','hybrid'])],'startDate'=>$month,'endDate'=>$month,'description'=>$text,'responsibilities'=>$array,'responsibilities.*'=>$item,'contributions'=>$array,'contributions.*'=>$item,'technologies'=>$array,'technologies.*'=>$item,'relatedProjectSlugs'=>$links,'relatedProjectSlugs.*'=>$link,'featured'=>['required','boolean']],
            'achievements' => ['title'=>$short,'slug'=>$slug,'description'=>$text,'category'=>['required',Rule::in(['academic','technical','project','professional','competition','award','other'])],'type'=>['required',Rule::in(['achievement','milestone'])],'status'=>['required',Rule::in(['completed','in-progress'])],'organization'=>$nullable,'date'=>$month,'image'=>$media,'evidenceUrl'=>$url,'highlights'=>$array,'highlights.*'=>$item,'skills'=>$array,'skills.*'=>$item,'relatedProjectSlug'=>['present','nullable','string',Rule::exists('projects','slug')->whereNull('deleted_at')],'featured'=>['required','boolean']],
            'services' => ['title'=>$short,'slug'=>$slug,'shortDescription'=>$short,'description'=>$text,'category'=>['required',Rule::in(['web','database','ai','mobile','desktop','maintenance'])],'readiness'=>['required',Rule::in(['project-based','developing'])],'icon'=>$short,'image'=>$media,'technologies'=>$array,'technologies.*'=>$item,'deliverables'=>$array,'deliverables.*'=>$item,'relatedProjectSlugs'=>$links,'relatedProjectSlugs.*'=>$link,'featured'=>['required','boolean']],
            'process' => ['title'=>$short,'description'=>$text,'icon'=>$short,'activities'=>$array,'activities.*'=>$item],
            'faqs' => ['question'=>$short,'answer'=>$text],
            'resume' => ['headline'=>$short,'professionalSummary'=>$text,'careerObjective'=>$text,'skillGroups'=>$array,'skillGroups.*'=>['required','array:id,title,skills'],'skillGroups.*.id'=>['required','integer','distinct','min:1'],'skillGroups.*.title'=>$short,'skillGroups.*.skills'=>$array,'skillGroups.*.skills.*'=>$item,'softSkills'=>$array,'softSkills.*'=>$item,'featuredProjectSlugs'=>$links,'featuredProjectSlugs.*'=>$link,'additionalProjects'=>$array,'additionalProjects.*'=>$item],
            'blog' => ['title'=>$short,'slug'=>$slug,'excerpt'=>$text,'category'=>['required',Rule::in(['web','software-engineering','ai','database','mobile','tools','other'])],'status'=>['required',Rule::in(['draft','published','archived'])],'author'=>$short,'coverImage'=>$media,'publishedAt'=>['present','nullable','date_format:Y-m-d'],'updatedAt'=>['present','nullable','date_format:Y-m-d'],'tags'=>$array,'tags.*'=>$item,'content'=>['present','array','max:100'],'content.*'=>['required','array:id,heading,paragraphs,code,codeLanguage'],'content.*.id'=>['required','integer','distinct','min:1'],'content.*.heading'=>$short,'content.*.paragraphs'=>$array,'content.*.paragraphs.*'=>['required','string','max:20000'],'content.*.code'=>['nullable','string','max:30000'],'content.*.codeLanguage'=>['nullable','string','max:100'],'relatedProjectSlugs'=>$links,'relatedProjectSlugs.*'=>$link,'featured'=>['required','boolean'],'isPlaceholder'=>['required','boolean']],
            'about' => ['heading'=>$short,'paragraphs'=>$array,'paragraphs.*'=>$item,'careerObjective'=>$text,
                'details'=>$array,'details.*'=>['required','array:id,label,value,icon'],'details.*.id'=>['required','integer','distinct','min:1'],'details.*.label'=>$short,'details.*.value'=>$short,'details.*.icon'=>$short,
                'specializations'=>$array,'specializations.*'=>['required','array:id,title,description,icon'],'specializations.*.id'=>['required','integer','distinct','min:1'],'specializations.*.title'=>$short,'specializations.*.description'=>$text,'specializations.*.icon'=>$short],
            'philosophy' => ['title'=>$short,'description'=>$text,'icon'=>$short],
            'competencies' => ['title'=>$short,'description'=>$text,'icon'=>$short,'skills'=>$array,'skills.*'=>$item],
            'learning' => ['title'=>$short,'description'=>$text,'icon'=>$short,'status'=>['required',Rule::in(['completed','in-progress','planned'])],'technologies'=>$array,'technologies.*'=>$item],
            'opportunities' => ['title'=>$short],
            'settings' => ['siteName'=>$short,'availability'=>['required',Rule::in(['available','unavailable','busy'])],'contactEnabled'=>['required','boolean'],'resumeUrl'=>['present','nullable','string','max:255',function($attribute,$value,$fail){ if ($value === null || $value === '/documents/Burhan_Ahmad_CV.pdf') return; if (!preg_match('#^/media/([0-9a-f-]{36})$#D',$value,$matches) || !PortfolioMedia::whereKey($matches[1])->where('is_public',true)->where('mime_type','application/pdf')->exists()) $fail('Select a published PDF from the media library.'); }]],
            default => throw new \InvalidArgumentException('Unknown content type.'),
        };
    }

    public function validate(string $kind, array $input): array
    {
        $rules = $this->rules($kind);
        $keys = array_filter(array_keys($rules), fn ($key) => !str_contains($key,'.'));
        $rules = array_combine(array_map(fn ($key) => 'data.'.$key,array_keys($rules)),array_values($rules));
        $validated = Validator::make($input, [
            'data'=>['required','array:'.implode(',',$keys)],
            'is_active'=>['required','boolean'],
            'sort_order'=>['required','integer','between:0,10000'],
            ...$rules,
        ])->validate();
        $data = $validated['data'];
        if ($kind === 'experience' && $data['startDate'] && $data['endDate'] && $data['endDate'] < $data['startDate']) {
            throw ValidationException::withMessages(['data.endDate'=>'End date cannot precede start date.']);
        }
        if ($kind === 'blog' && $data['status'] === 'published' && ($data['isPlaceholder'] || !$data['publishedAt'] || empty($data['content']) || !collect($data['content'])->contains(fn ($section) => !empty($section['paragraphs']) || !empty($section['code'])))) {
            throw ValidationException::withMessages(['data.content'=>'Published articles need real content, a publication date, and must not be placeholders.']);
        }
        foreach (['featured','isPlaceholder','contactEnabled'] as $field) {
            if (array_key_exists($field,$data)) $data[$field]=(bool)$data[$field];
        }
        $validated['data']=$data;
        return $validated;
    }

    public function syncProjects(PortfolioContent $record): void
    {
        $field = self::PROJECT_FIELDS[$record->kind] ?? null;
        if (!$field) return;
        $slugs = $record->data[$field] ?? [];
        if (is_string($slugs)) $slugs=[$slugs];
        $ids=Project::query()->whereIn('slug',$slugs)->pluck('id','slug');
        $pivot=[];
        foreach ($slugs as $index=>$slug) if (isset($ids[$slug])) $pivot[$ids[$slug]]=['sort_order'=>$index];
        $record->projects()->sync($pivot);
    }
}
