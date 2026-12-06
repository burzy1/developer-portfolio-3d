<?php

namespace Database\Seeders;

use App\Models\Certification;
use App\Models\CertificationCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class CertificationSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'development' => 'Software Development',
            'ai' => 'Artificial Intelligence',
            'database' => 'Database Technologies',
            'cloud' => 'Cloud Computing',
            'professional' => 'Professional Development',
            'other' => 'Other Certifications',
        ];

        $records = json_decode(
            File::get(
                database_path('data/certifications.json')
            ),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        /* VALIDATE IMPORTED DATA */

        Validator::make(
            ['certifications' => $records],
            [
                'certifications' => [
                    'required', 'array', 'min:1',
                ],

                'certifications.*.title' => [
                    'required', 'string', 'max:255',
                ],

                'certifications.*.slug' => [
                    'required',
                    'string',
                    'max:255',
                    'distinct',
                    'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                ],

                'certifications.*.issuer' => [
                    'required', 'string', 'max:255',
                ],

                'certifications.*.description' => [
                    'required', 'string',
                ],

                'certifications.*.category' => [
                    'required',
                    Rule::in(array_keys($categories)),
                ],

                'certifications.*.issueDate' => [
                    'nullable', 'date_format:Y-m',
                ],

                'certifications.*.expirationDate' => [
                    'nullable', 'date_format:Y-m',
                ],

                'certifications.*.credentialUrl' => [
                    'nullable', 'url:http,https', 'max:2048',
                ],

                'certifications.*.credentialId' => [
                    'nullable', 'string', 'max:255',
                ],

                'certifications.*.skills' => [
                    'present', 'array',
                ],

                'certifications.*.skills.*' => [
                    'required', 'string', 'max:255',
                ],

                'certifications.*.featured' => [
                    'required', 'boolean',
                ],

                'certifications.*.isPlaceholder' => [
                    'required', 'boolean',
                ],
            ]
        )->validate();

        DB::transaction(function () use (
            $categories,
            $records
        ) {

            $categoryIds = [];

            /* CREATE CERTIFICATION CATEGORIES */

            foreach ($categories as $slug => $name) {

                $category = CertificationCategory::firstOrCreate(
                    ['slug' => $slug],
                    [
                        'name' => $name,
                        'sort_order' => count($categoryIds),
                    ]
                );

                $categoryIds[$slug] = $category->id;
            }

            /* IMPORT CERTIFICATIONS */

            foreach ($records as $index => $record) {

                Certification::withTrashed()->firstOrCreate(

                    [
                        'slug' => $record['slug'],
                    ],

                    [
                        'category_id' =>
                            $categoryIds[$record['category']],

                        'title' => $record['title'],

                        'issuer' => $record['issuer'],

                        'description' => $record['description'],

                        'issue_date' =>
                            $record['issueDate'] ?? null,

                        'expiration_date' =>
                            $record['expirationDate'] ?? null,

                        'credential_id' =>
                            $record['credentialId'] ?? null,

                        'credential_url' =>
                            $record['credentialUrl'] ?? null,

                        'image' => $record['image'] ?? null,

                        'issuer_logo' =>
                            $record['issuerLogo'] ?? null,

                        'skills' => $record['skills'],

                        'featured' => $record['featured'],

                        'is_active' =>
                            !$record['isPlaceholder'],

                        'sort_order' => $index + 1,
                    ]
                );
            }
        });

        $this->command?->info(
            'Certification categories and records initialized.'
        );
    }
}