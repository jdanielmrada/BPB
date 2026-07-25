<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Production / Real Configuration Seeders
        $this->call([
            RolesAndPermissionsSeeder::class,
            AdminUserSeeder::class,
            AfiLevelsRealSeeder::class,
            SiteSettingsSeeder::class,
        ]);

        // 2. Demo / Testing Seeders (conditional on environment)
        if (app()->environment('local', 'testing')) {
            $this->call([
                DemoDataSeeder::class,
                DiscipuladoDemoSeeder::class,
                DiscipuladoComplejoSeeder::class,
                MinisterioMembershipSeeder::class,
                AfiMassSeeder::class,
                PersonasHistoricasSeeder::class,
            ]);
        }
    }
}
