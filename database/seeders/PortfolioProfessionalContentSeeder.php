<?php

namespace Database\Seeders;

use App\Models\PortfolioContent;
use App\Models\Project;
use App\Services\PortfolioContentSchema;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PortfolioProfessionalContentSeeder extends Seeder
{
    public function run(): void
    {
        if (!app()->environment('local') || DB::connection()->getDatabaseName() !== 'developer_portfolio') {
            throw new RuntimeException('Run only against the local developer_portfolio database.');
        }
        $apply = getenv('PORTFOLIO_CONTENT_APPLY') === 'YES';
        $schema = app(PortfolioContentSchema::class);
        $patches = json_decode(file_get_contents(database_path('data/professional-content-upgrade.json')), true, 512, JSON_THROW_ON_ERROR);
        DB::transaction(function () use ($apply, $schema, $patches) {
            $published = Project::published()->pluck('slug')->all();
            $expected = ['prestige-exotic-car-rental','medivora-hms','advanced-javascript-quiz-app','gradebook-service','hotel-room-management-system','student-management-system','qr-code-generator'];
            sort($published); sort($expected);
            if ($published !== $expected) throw new RuntimeException('Published project inventory has changed. No updates applied.');
            $plan = []; $backup = []; $counts = [];
            foreach ($patches as $patch) {
                $kind = $patch['kind'];
                $record = PortfolioContent::where('kind', $kind)->where('key', $patch['key'])->lockForUpdate()->sole();
                // Never replace a published or already reviewed article with a draft.
                if ($kind === 'blog' && (($record->data['status'] ?? '') !== 'draft' || $record->is_active || !($record->data['isPlaceholder'] ?? false))) {
                    $this->command->warn('Preserved existing reviewed/non-placeholder article: '.$record->key);
                    continue;
                }
                $data = array_replace($record->data, $patch['patch']);
                $input = $schema->validate($kind, ['data'=>$data,'is_active'=>$record->is_active,'sort_order'=>$record->sort_order]);
                $oldPivot = $record->projects()->get()->map(fn ($p) => ['id'=>$p->id,'sort_order'=>(int)$p->pivot->sort_order])->all();
                $field = PortfolioContentSchema::PROJECT_FIELDS[$kind] ?? null;
                if ($field) {
                    $links = $data[$field] ?? [];
                    foreach ((array)$links as $slug) if (!in_array($slug,$published,true)) throw new RuntimeException('Unpublished project reference: '.$slug);
                }
                $backup[] = ['record'=>$record->getAttributes(),'projects'=>$oldPivot];
                $plan[] = [$record, $input];
                $counts[$kind] = ($counts[$kind] ?? 0) + 1;
                $this->command->line(($apply?'Apply: ':'Preview: ').$kind.' / '.$record->key.' — '.($data['title'] ?? $data['heading'] ?? $data['question'] ?? $data['headline'] ?? 'content'));
            }
            foreach ($counts as $kind=>$count) $this->command->line("$kind: $count");
            if (!$apply) { $this->command->info('Preview passed. No database changes.'); return; }
            if (!$plan) { $this->command->info('No eligible records.'); return; }
            $dir = storage_path('app/private/professional-content-backups');
            if (!is_dir($dir) && !mkdir($dir,0700,true) && !is_dir($dir)) throw new RuntimeException('Cannot create private backup directory.');
            $file = $dir.'/before-'.gmdate('Ymd-His').'-'.bin2hex(random_bytes(5)).'.json';
            $bytes = json_encode(['version'=>1,'database'=>DB::connection()->getDatabaseName(),'records'=>$backup], JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
            if (file_put_contents($file,$bytes,LOCK_EX) !== strlen($bytes)) throw new RuntimeException('Backup failed. No changes applied.');
            $this->command->info('Private backup: '.$file);
            foreach ($plan as [$record,$input]) {
                $record->fill($input);
                if ($record->isDirty()) $record->saveOrFail();
                $schema->syncProjects($record);
            }
            $this->command->info('Updated '.count($plan).' existing content records. Project records, media and credentials untouched.');
        });
    }
}
