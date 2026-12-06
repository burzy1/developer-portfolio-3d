<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class PortfolioProfileSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::where(
            'email',
            config('portfolio.owner_email')
        )
            ->where('role', User::ROLE_ADMIN)
            ->firstOrFail();

        DB::transaction(function () use ($user) {

            $profile = $user->profile()->firstOrCreate(
                [],
                [
                    'name' => 'Burhan Ahmad',

                    'headline' =>
                        'Software Engineering Student & Developer',

                    'introduction' => null,

                    'biography' => null,

                    'location' => 'Islamabad, Pakistan',

                    'avatar' => null,

                    'about_image' => null,

                    'email' => 'burhanahmadcase@gmail.com',

                    'phone' => '+923191295218',

                    'phone_display' => '+92 319 1295218',

                    'whatsapp' => '923191295218',

                    'is_public' => true,

                    'show_email' => true,

                    'show_phone' => true,

                    'show_whatsapp' => true,
                ]
            );

            $socialLinks = [

                [
                    'platform' => 'github',

                    'label' => 'GitHub',

                    'url' =>
                        'https://github.com/burhanahmad878',

                    'is_active' => true,

                    'sort_order' => 1,
                ],

                [
                    'platform' => 'linkedin',

                    'label' => 'LinkedIn',

                    'url' =>
                        'https://www.linkedin.com/in/burhan-ahmad-9b1949333/',

                    'is_active' => true,

                    'sort_order' => 2,
                ],

            ];

            foreach ($socialLinks as $link) {

                $profile->socialLinks()->firstOrCreate(
                    [
                        'platform' => $link['platform'],
                    ],
                    $link
                );
            }
        });

        Cache::forget(
            config('portfolio.profile_cache_key')
        );

        $this->command?->info(
            'Portfolio profile and social links initialized.'
        );
    }
}