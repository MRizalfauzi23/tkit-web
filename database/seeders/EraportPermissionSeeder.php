<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EraportPermissionSeeder extends Seeder
{
    /**
     * Seed default e-raport permissions and role mapping.
     */
    public function run(): void
    {
        DB::transaction(function (): void {
            $permissions = [
                [
                    'slug' => 'eraport.master.manage',
                    'name' => 'Manage Master Eraport',
                    'description' => 'Kelola master aspek, indikator, dan skala capaian e-raport.',
                ],
                [
                    'slug' => 'eraport.observasi.manage',
                    'name' => 'Manage Observasi Eraport',
                    'description' => 'Kelola observasi perkembangan anak untuk e-raport.',
                ],
                [
                    'slug' => 'eraport.raport.manage',
                    'name' => 'Manage Eraport',
                    'description' => 'Kelola draft e-raport dan detail capaian indikator.',
                ],
                [
                    'slug' => 'eraport.raport.validate',
                    'name' => 'Validate Eraport',
                    'description' => 'Validasi e-raport sebelum dipublish.',
                ],
                [
                    'slug' => 'eraport.raport.publish',
                    'name' => 'Publish Eraport',
                    'description' => 'Publish e-raport untuk dilihat wali murid.',
                ],
            ];

            $permissionIds = collect($permissions)
                ->map(function (array $item): int {
                    return Permission::query()->updateOrCreate(
                        ['slug' => $item['slug']],
                        [
                            'name' => $item['name'],
                            'description' => $item['description'],
                        ],
                    )->id;
                })
                ->all();

            $adminRole = Role::query()->firstOrCreate(
                ['slug' => 'admin'],
                ['name' => 'Admin', 'description' => 'Administrator sistem'],
            );
            $guruRole = Role::query()->firstOrCreate(
                ['slug' => 'guru-kelas'],
                ['name' => 'Guru Kelas', 'description' => 'Guru kelas pengampu e-raport'],
            );
            $kepalaRole = Role::query()->firstOrCreate(
                ['slug' => 'kepala-sekolah'],
                ['name' => 'Kepala Sekolah', 'description' => 'Reviewer dan approver e-raport'],
            );

            $adminRole->permissions()->syncWithoutDetaching($permissionIds);

            $guruPermissionIds = Permission::query()
                ->whereIn('slug', [
                    'eraport.observasi.manage',
                    'eraport.raport.manage',
                ])
                ->pluck('id')
                ->all();
            $guruRole->permissions()->sync($guruPermissionIds);

            $kepalaPermissionIds = Permission::query()
                ->whereIn('slug', [
                    'eraport.raport.validate',
                    'eraport.raport.publish',
                ])
                ->pluck('id')
                ->all();
            $kepalaRole->permissions()->sync($kepalaPermissionIds);
        });
    }
}

