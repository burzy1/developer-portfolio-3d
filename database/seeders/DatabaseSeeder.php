<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/** Fresh installation only. For an existing portfolio, run RemainingPortfolioSeeder alone. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            TechnologySeeder::class, ProjectSeeder::class, CertificationSeeder::class,
            EducationSeeder::class, RemainingPortfolioSeeder::class,
        ]);
        if (User::where('email',config('portfolio.owner_email'))->where('role',User::ROLE_ADMIN)->exists()) {
            $this->call(PortfolioProfileSeeder::class);
        } else {
            $this->command?->warn('No configured owner administrator exists. Create the owner securely and run PortfolioProfileSeeder.');
        }
    }
}
