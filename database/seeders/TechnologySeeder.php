<?php

namespace Database\Seeders;

use App\Models\Technology;
use App\Models\TechnologyCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class TechnologySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'languages' => 'Programming Languages',
            'frameworks' => 'Frameworks & Libraries',
            'databases' => 'Databases',
            'tools' => 'Development Tools',
            'ai' => 'Artificial Intelligence',
        ];

        $path = database_path('data/technologies.json');

        $records = json_decode(
            File::get($path),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        Validator::make(
            ['technologies' => $records],
            [
                'technologies' => ['required', 'array', 'min:1'],

                'technologies.*.name' => [
                    'required', 'string', 'max:100', 'distinct',
                ],

                'technologies.*.description' => [
                    'required', 'string', 'max:5000',
                ],

                'technologies.*.category' => [
                    'required',
                    Rule::in(array_keys($categories)),
                ],

                'technologies.*.icon' => [
                    'required', 'string', 'max:100',
                ],

                'technologies.*.color' => [
                    'required', 'string', 'max:30',
                ],

                'technologies.*.status' => [
                    'required',
                    Rule::in(Technology::STATUSES),
                ],
            ]
        )->validate();

        DB::transaction(function () use ($categories, $records) {

            $categoryIds = [];

            $order = 0;

            foreach ($categories as $slug => $name) {

                $category = TechnologyCategory::firstOrCreate(
                    ['slug' => $slug],
                    [
                        'name' => $name,
                        'sort_order' => $order++,
                    ]
                );

                $categoryIds[$slug] = $category->id;
            }

            foreach ($records as $index => $record) {

                // Explicit slugs prevent ambiguity for C++ and C#.

                $slug = match ($record['name']) {
                    'C++' => 'cpp',
                    'C#' => 'c-sharp',
                    default => Str::slug($record['name']),
                };

                if ($slug === '') {
                    throw new \RuntimeException(
                        'Invalid technology name: '.$record['name']
                    );
                }

                Technology::firstOrCreate(
                    ['slug' => $slug],
                    [
                        'category_id' =>
                            $categoryIds[$record['category']],

                        'name' => $record['name'],
                        'description' => $record['description'],
                        'icon' => $record['icon'],
                        'color' => $record['color'],
                        'status' => $record['status'],
                        'featured' => false,
                        'is_active' => true,
                        'sort_order' => $index + 1,
                    ]
                );
            }
        });

        $this->command?->info(
            'Technology categories and records initialized.'
        );
    }
}