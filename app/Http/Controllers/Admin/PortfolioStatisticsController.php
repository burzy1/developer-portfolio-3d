<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\{Project,Technology,Certification,Education,ContactInquiry,PortfolioMedia,PortfolioContent,TechnologyCategory};
use App\Services\PortfolioContentService;
class PortfolioStatisticsController extends Controller
{
    public function __invoke(PortfolioContentService $service)
    {
        $degree = Education::active()->currentDegree()->ordered()->first();
        $semesters = $degree ? $degree->semesterResults()->active()->completed()->get()->map(fn ($row) => [
            'semester' => $row->semester,
            'gpa' => $row->gpa === null ? null : (float) $row->gpa,
            'cgpa' => $row->cgpa === null ? null : (float) $row->cgpa,
        ])->values() : [];
        $analytics = [
            'project_status' => $this->distribution(Project::query(), 'development_status', ['completed'=>'Completed','in-development'=>'In development','planned'=>'Planned']),
            'technology_status' => $this->distribution(Technology::query(), 'status', ['learning'=>'Learning','practicing'=>'Practicing']),
            'inquiry_status' => $this->distribution(ContactInquiry::query(), 'status', ['new'=>'New','read'=>'Read','replied'=>'Replied','archived'=>'Archived']),
            'technology_categories' => TechnologyCategory::withCount('technologies')->orderBy('sort_order')->orderBy('id')->get()->map(fn ($category) => ['label'=>$category->name,'value'=>(int) $category->technologies_count])->values(),
            'semester_results' => $semesters,
        ];
        return response()->json(['statistics'=>[
            'projects'=>Project::count(),'published_projects'=>Project::published()->count(),
            'technologies'=>Technology::count(),'certifications'=>Certification::count(),'educations'=>Education::count(),
            'experience'=>PortfolioContent::where('kind','experience')->count(), 'achievements'=>PortfolioContent::where('kind','achievements')->count(),
            'services'=>PortfolioContent::where('kind','services')->count(),'blog_posts'=>PortfolioContent::where('kind','blog')->count(),
            'published_blog_posts'=>$service->publicQuery('blog')->count(),
            'inquiries'=>ContactInquiry::count(),'unread_inquiries'=>ContactInquiry::where('status','new')->count(),'media'=>PortfolioMedia::count(),
        ], 'analytics'=>$analytics])->header('Cache-Control','private, no-store');
    }

    private function distribution(\Illuminate\Database\Eloquent\Builder $query, string $column, array $labels): array
    {
        $counts = $query->selectRaw($column.' as bucket, count(*) as total')->groupBy($column)->pluck('total', 'bucket');
        $result = [];
        foreach ($labels as $key => $label) {
            $result[] = ['label'=>$label, 'value'=>(int) ($counts[$key] ?? 0)];
        }
        $other = (int) $counts->except(array_keys($labels))->sum();
        if ($other > 0) $result[] = ['label'=>'Other','value'=>$other];
        return $result;
    }
}
