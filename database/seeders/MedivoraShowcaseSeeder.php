<?php

namespace Database\Seeders;

use App\Models\{PortfolioMedia,Project,ProjectCategory,Technology,User};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\{DB,Storage};

/** Adds the new web application without modifying the original C++ case study. */
final class MedivoraShowcaseSeeder extends Seeder
{
    public function run(): void
    {
        if (DB::connection()->getDatabaseName() !== 'developer_portfolio') {
            throw new \RuntimeException('Use the DeveloperPortfolio database named developer_portfolio. Do not run in Medivora HMS.');
        }
        $owner = User::query()->where('email',config('portfolio.owner_email'))->where('role','admin')->whereNotNull('email_verified_at')->firstOrFail();
        $category = ProjectCategory::where('slug','web')->firstOrFail();
        $existing = Project::withTrashed()->where('slug','medivora-hms')->first();
        if ($existing?->trashed()) throw new \RuntimeException('Medivora project is in the recycle bin. Restore it explicitly first.');
        $manifest = json_decode(file_get_contents(database_path('data/medivora-showcase/manifest.json')),true,512,JSON_THROW_ON_ERROR);
        $createdPaths = [];
        try {
            DB::transaction(function () use ($owner,$category,$manifest,&$createdPaths) {
                $urls = [];
                foreach ($manifest as $entry) {
                    $file = database_path('data/medivora-showcase/'.$entry['filename']);
                    if (!is_file($file) || hash_file('sha256',$file)!==$entry['sha256']) throw new \RuntimeException('Missing or changed showcase asset: '.$entry['filename']);
                    $size = getimagesize($file);
                    if (!$size || $size['mime']!=='image/webp' || $size[0]*$size[1]>40000000 || filesize($file)>10485760) throw new \RuntimeException('Invalid showcase image.');
                    $path = 'portfolio-media/medivora-'.$entry['sha256'].'.webp';
                    $media = PortfolioMedia::where('path',$path)->first();
                    // Do not override a later explicit administrator unpublication.
                    if ($media && !$media->is_public) continue;
                    if (!Storage::disk('local')->exists($path)) {
                        if (!Storage::disk('local')->put($path,file_get_contents($file))) throw new \RuntimeException('Could not copy showcase image.');
                        $createdPaths[]=$path;
                    } elseif (hash('sha256',Storage::disk('local')->get($path))!==$entry['sha256']) {
                        throw new \RuntimeException('Existing media path has different content. No overwrite attempted.');
                    }
                    if (!$media) $media=PortfolioMedia::create(['path'=>$path,'original_name'=>'medivora-'.$entry['filename'],'mime_type'=>'image/webp','size'=>filesize($file),'is_public'=>true,'uploaded_by'=>$owner->id]);
                    $urls[$entry['filename']]=['url'=>'/media/'.$media->id,'caption'=>$entry['caption']];
                }
                $project = Project::firstOrCreate(['slug'=>'medivora-hms'],[
                    'category_id'=>$category->id,
                    'title'=>'Medivora HMS — Hospital Management System',
                    'description'=>'A full-stack hospital management application with a public website, seven access roles, patient administration, appointment scheduling, clinical workflows, pharmacy, billing and operational analytics. Prepared as a software product for evaluation with synthetic data; production healthcare validation remains pending.',
                    'image'=>$urls['01-home.webp']['url']??null,
                    'github_url'=>null,'live_url'=>null,'development_status'=>'in-development','publication_status'=>'published','featured'=>true,'sort_order'=>20,'published_at'=>now(),
                    'additional_technologies'=>['Laravel Blade','SVG','PHPUnit'],
                ]);
                if ($project->wasRecentlyCreated) {
                    $project->technologies()->sync(Technology::whereIn('slug',['laravel','php','react','typescript','mysql','tailwindcss','inertia','git'])->pluck('id')->all());
                }
                if (!$project->image && isset($urls['01-home.webp'])) $project->update(['image'=>$urls['01-home.webp']['url']]);
                $project->caseStudy()->firstOrCreate([], [
                    'overview'=>'Medivora HMS is a separate web application evolved from the original C++ Hospital Management System. It combines a public product website with a protected operational workspace for patient registration, scheduling, clinical records, pharmacy, admissions, billing and analytics. Captures show the software using isolated synthetic records, not a real hospital.',
                    'problem_statement'=>'Hospital management involves coordinating appointments, clinical records, stock, beds and billing while enforcing appropriate access to sensitive information.',
                    'proposed_solution'=>'Implement a centralized relational application with role-aware interfaces, transactional workflows, administrative content tools and a public-facing request system.',
                    'project_type'=>'Full-Stack Web Application',
                    'role'=>'Software Developer',
                    'features'=>[
                        ['id'=>1,'title'=>'Public website and directory','description'=>'Published profiles, departments, services, inquiries and appointment request tracking.','icon'=>'globe'],
                        ['id'=>2,'title'=>'Role-based hospital workspace','description'=>'Seven roles with protected resource access and permission-filtered navigation.','icon'=>'security'],
                        ['id'=>3,'title'=>'Patient and appointment administration','description'=>'Patient registration, doctor schedules, booking conflict checks and staff-reviewed requests.','icon'=>'booking'],
                        ['id'=>4,'title'=>'Clinical and pharmacy workflows','description'=>'Medical records, lab orders, prescriptions, dispensing and stock movements.','icon'=>'database'],
                        ['id'=>5,'title'=>'Admissions and billing','description'=>'Room/bed allocation, discharge, invoice balances and payment records.','icon'=>'layers'],
                        ['id'=>6,'title'=>'Analytics and reporting','description'=>'Live operational metrics, six charts, CSV reports and audit records.','icon'=>'chart'],
                        ['id'=>7,'title'=>'Customer configuration','description'=>'Editable organization details, website content and approved profile publication.','icon'=>'dashboard'],
                    ],
                    'architecture'=>[
                        ['id'=>1,'title'=>'Presentation layer','description'=>'Public Blade templates and React workspace components.','technologies'=>['Blade','React','TypeScript','CSS','SVG']],
                        ['id'=>2,'title'=>'Application and authorization','description'=>'Routes, validation, middleware and scoped database queries.','technologies'=>['Laravel','Inertia.js','PHP']],
                        ['id'=>3,'title'=>'Transactional business workflows','description'=>'Appointment, inventory, admissions and payment constraints.','technologies'=>['Laravel Services','MySQL Transactions']],
                        ['id'=>4,'title'=>'Persistence','description'=>'Relational tables, constrained references and private editorial storage.','technologies'=>['MySQL','Migrations','Private Storage']],
                    ],
                    'database_entities'=>['Users','Patients','Doctors','Departments','Doctor schedules','Appointments','Medical records','Prescriptions','Medicines','Stock movements','Laboratory orders','Rooms','Beds','Admissions','Invoices','Payments','Notifications','Audit logs','Hospital settings','Public appointment requests','Public inquiries','Public site content'],
                    'design_patterns'=>['Service layer','Model-View-Controller','Reusable React components','Middleware and scoped access'],
                    'challenges'=>[
                        ['id'=>1,'challenge'=>'Concurrent appointment, bed and stock operations','solution'=>'Database transactions and business rules prevent conflicting operations.'],
                        ['id'=>2,'challenge'=>'Public and private information separation','solution'=>'Published profiles, scoped queries, protected routes and private record handling.'],
                        ['id'=>3,'challenge'=>'Product presentation without a real hospital dataset','solution'=>'Use transparent synthetic fixtures and an approved-content publication workflow.'],
                    ],
                    'security_practices'=>['Authenticated role-based access','Server-side validation','CSRF protection and rate limiting','Private media storage','Sample-account restrictions in production','Public intake opt-in and noindex defaults','Independent production security and healthcare review still required'],
                    'learning_outcomes'=>['Relational healthcare workflow modeling','Transactional business logic','Role-based access and scoped queries','React and TypeScript administration interfaces','Database-driven analytics','Public content and commercial evaluation preparation'],
                ]);
                $sort=(int)$project->images()->max('sort_order');
                foreach ($urls as $filename=>$asset) {
                    if ($filename==='01-home.webp') continue;
                    if (!$project->images()->where('image',$asset['url'])->exists()) $project->images()->create(['image'=>$asset['url'],'caption'=>$asset['caption'],'sort_order'=>++$sort]);
                }
            });
        } catch (\Throwable $e) {
            foreach($createdPaths as $path) {
                if (!PortfolioMedia::where('path',$path)->exists()) Storage::disk('local')->delete($path);
            }
            throw $e;
        }
        $this->command?->info('Medivora HMS showcase imported. Existing projects and customized content were preserved.');
    }
}
