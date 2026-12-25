<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class LocationSeeder extends Seeder
{
    /**
     * Seed Indian states and cities into state_master and city_master.
     * Idempotent: preserves existing records, IDs, and foreign keys.
     */
    public function run(): void
    {
        $statesPath = database_path('data/indian_states.json');
        $citiesPath = database_path('data/indian_cities.json');

        if (!File::exists($statesPath) || !File::exists($citiesPath)) {
            $this->command?->error('Dataset files not found in database/data/.');
            return;
        }

        $statesData = json_decode(File::get($statesPath), true) ?? [];
        $citiesData = json_decode(File::get($citiesPath), true) ?? [];

        DB::transaction(function () use ($statesData, $citiesData) {
            $now = now();

            // 1. Map existing states (case-insensitive) to preserve IDs
            $existingStates = DB::table('state_master')
                ->select('id', 'name')
                ->get()
                ->mapWithKeys(fn ($row) => [mb_strtolower(trim($row->name)) => $row->id])
                ->toArray();

            $newStates = [];
            foreach ($statesData as $state) {
                $name = trim($state['name'] ?? '');
                if ($name === '') {
                    continue;
                }
                $key = mb_strtolower($name);
                if (!isset($existingStates[$key]) && !isset($newStates[$key])) {
                    $newStates[$key] = [
                        'name' => $name,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            if (!empty($newStates)) {
                foreach (array_chunk(array_values($newStates), 100) as $chunk) {
                    DB::table('state_master')->insert($chunk);
                }
            }

            // Refresh state map after inserting new states
            $stateMap = DB::table('state_master')
                ->select('id', 'name')
                ->get()
                ->mapWithKeys(fn ($row) => [mb_strtolower(trim($row->name)) => $row->id])
                ->toArray();

            // 2. Map existing cities per state to prevent duplicates
            $existingCities = DB::table('city_master')
                ->select('state_id', 'name')
                ->get()
                ->mapWithKeys(fn ($row) => [
                    $row->state_id . '|' . mb_strtolower(trim($row->name)) => true,
                ])
                ->toArray();

            $newCities = [];
            foreach ($citiesData as $city) {
                $cityName = trim($city['name'] ?? '');
                $stateName = trim($city['state_name'] ?? '');

                if ($cityName === '' || $stateName === '') {
                    continue;
                }

                $stateId = $stateMap[mb_strtolower($stateName)] ?? null;
                if (!$stateId) {
                    continue;
                }

                $cityKey = $stateId . '|' . mb_strtolower($cityName);
                if (!isset($existingCities[$cityKey]) && !isset($newCities[$cityKey])) {
                    $newCities[$cityKey] = [
                        'state_id' => $stateId,
                        'name' => $cityName,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            if (!empty($newCities)) {
                foreach (array_chunk(array_values($newCities), 500) as $chunk) {
                    DB::table('city_master')->insert($chunk);
                }
            }

            $this->command?->info(sprintf(
                'LocationSeeder: %d states added (%d total), %d cities added (%d total).',
                count($newStates),
                count($stateMap),
                count($newCities),
                count($existingCities) + count($newCities)
            ));
        });
    }
}
