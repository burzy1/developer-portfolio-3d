<?php
namespace App\Services;

use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PortfolioSeo
{
    public const PAGES = [
        'home' => ['', 'Software Engineering Portfolio', 'Explore Burhan Ahmad’s software development projects, technical skills and academic background.'],
        'portfolio.about' => ['about', 'About', 'Learn about Burhan Ahmad and his software engineering development journey.'],
        'portfolio.skills' => ['skills', 'Technical Skills', 'Explore programming languages, frameworks and software engineering competencies.'],
        'portfolio.projects' => ['projects', 'Software Projects', 'Explore published full-stack applications, project architectures and technical case studies.'],
        'portfolio.certifications' => ['certifications', 'Certifications', 'Explore listed learning credentials and certifications.'],
        'portfolio.education' => ['education', 'Education', 'Explore academic background and software engineering studies.'],
        'portfolio.experience' => ['experience', 'Project Experience', 'Explore independent and academic software development experience.'],
        'portfolio.achievements' => ['achievements', 'Achievements', 'Explore project milestones and technical achievements.'],
        'portfolio.services' => ['services', 'Development Services', 'Explore project-based software development capabilities.'],
        'portfolio.resume' => ['resume', 'Resume', 'Explore Burhan Ahmad’s software engineering resume.'],
        'portfolio.blog' => ['blog', 'Technical Articles', 'Explore published articles on software engineering and web development.'],
        'portfolio.contact' => ['contact', 'Contact', 'Contact Burhan Ahmad about software development opportunities.'],
        'portfolio.insights' => ['insights', 'Developer Insights', 'Explore public developer and repository statistics.'],
    ];

    public function origin(): ?string
    {
        $origin = rtrim((string) config('portfolio_production.origin'), '/');
        $parts = parse_url($origin);
        if (!is_array($parts) || ($parts['scheme'] ?? '') !== 'https' || empty($parts['host']) || isset($parts['user'], $parts['pass']) || isset($parts['user']) || isset($parts['pass']) || isset($parts['query']) || isset($parts['fragment']) || !empty($parts['path']) || isset($parts['port'])) return null;
        $host = strtolower($parts['host']);
        if (!filter_var($host, FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME) || !str_contains($host, '.') || filter_var($host, FILTER_VALIDATE_IP) || str_ends_with($host, '.local') || str_ends_with($host, '.test') || str_ends_with($host, '.localhost') || str_ends_with($host, '.internal') || $host === 'example.com') return null;
        return 'https://'.$host;
    }

    public function enabled(): bool
    {
        return app()->isProduction() && (bool) config('portfolio_production.indexing') && $this->origin() !== null;
    }

    public function metadata(Request $request): array
    {
        $name = $request->route()?->getName();
        $page = self::PAGES[$name] ?? null;
        if ($name === 'portfolio.projects.show') {
            $project = Project::published()->where('slug', $request->route('slug'))->first(['slug','title','description']);
            if ($project) $page = ['projects/'.$project->slug, $project->title, $project->description];
        } elseif ($name === 'portfolio.blog.show') {
            $blog = app(PortfolioContentService::class)->publicQuery('blog')->where('key',$request->route('slug'))->first();
            if ($blog) $page = ['blog/'.$blog->key, $blog->data['title'] ?? 'Technical article', $blog->data['excerpt'] ?? 'Published technical article.'];
        }
        $title = $page ? $page[1].' | Burhan Ahmad' : 'Burhan Ahmad | Portfolio';
        $index = $page !== null && $this->enabled();
        return ['title'=>$title, 'description'=>$page ? Str::limit(trim(strip_tags((string) $page[2])), 160, '…') : '', 'index'=>$index, 'canonical'=>$index ? $this->origin().'/'.$page[0] : null];
    }

    public function urls(): array
    {
        if (!$this->enabled()) return [];
        $origin = $this->origin();
        $urls = array_map(fn ($page) => $origin.'/'.$page[0], array_values(self::PAGES));
        foreach (Project::published()->pluck('slug') as $slug) $urls[] = $origin.'/projects/'.rawurlencode($slug);
        foreach (app(PortfolioContentService::class)->publicQuery('blog')->pluck('key') as $slug) $urls[] = $origin.'/blog/'.rawurlencode($slug);
        return array_values(array_unique($urls));
    }
}
