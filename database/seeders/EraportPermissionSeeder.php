<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EraportPermissionSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $menuPermissions = [
                'dashboard',
                'master.ppdb.tahun_ajaran',
                'master.ppdb.kelas',
                'master.ppdb.rombel',
                'master.ppdb.jenis_pembayaran',
                'master.ppdb.jenis_pendaftaran',
                'master.ppdb.gelombang_ppdb',
                'master.ppdb.tahap',
                'master.ppdb.surat',
                'master.ppdb.biaya',
                'master.angket.forms',
                'master.angket.sections',
                'master.angket.pertanyaans',
                'master.eraport.aspeks',
                'master.eraport.indikators',
                'master.eraport.skala_capaians',
                'master.eraport.observasis',
                'master.eraport.raports',
                'master.website.setting',
                'master.website.informasi_pendaftaran',
                'master.website.testimoni',
                'master.website.sarana_prasarana',
                'master.website.galeri_sekolah',
                'prs.data_prs',
                'prs.data_siswa',
                'prs.angket.sudah_lengkap',
                'prs.angket.belum_lengkap',
                'prs.angket.sedang_diisi',
                'access.users',
                'access.roles',
                'access.permissions',
                'settings.data_sekolah',
                'settings.eraport',
                'settings.midtrans',
                'settings.fcm',
                'settings.profile',
                'settings.security',
                'settings.teams',
            ];

            $actionPermissions = [
                'access.users.manage',
                'access.roles.manage',
                'access.permissions.manage',
                'master.ppdb.manage',
                'master.angket.manage',
                'master.website.manage',
                'prs.manage',
                'settings.manage',
                'eraport.master.manage',
                'eraport.observasi.manage',
                'eraport.raport.manage',
                'eraport.raport.validate',
                'eraport.raport.publish',
            ];

            $allPermissions = collect($menuPermissions)
                ->concat($actionPermissions)
                ->unique()
                ->values();

            $permissionIdsBySlug = $allPermissions
                ->mapWithKeys(function (string $slug): array {
                    static $order = 0;
                    $order++;
                    $segments = explode('.', $slug);
                    $header = isset($segments[0]) ? strtoupper($segments[0]) : 'SYSTEM';
                    $menu = isset($segments[1]) ? strtoupper(str_replace('_', ' ', $segments[1])) : strtoupper($slug);
                    $pageName = strtoupper(str_replace(['.', '_'], ' ', $slug));
                    $url = '/'.str_replace('.', '/', $slug);
                    $isActionPermission = str_ends_with($slug, '.manage')
                        || str_ends_with($slug, '.validate')
                        || str_ends_with($slug, '.publish');
                    $permission = Permission::query()->updateOrCreate(
                        ['slug' => $slug],
                        [
                            'header' => $header,
                            'header_order' => 0,
                            'menu' => $menu,
                            'menu_order' => 0,
                            'submenu' => null,
                            'submenu_order' => 0,
                            'page_name' => $pageName,
                            'page_order' => $order,
                            'icon' => null,
                            'name' => $pageName,
                            'url' => $url,
                            'max' => 15,
                            'newtab' => false,
                            'sidebar' => !$isActionPermission,
                            'status' => true,
                            'description' => "Akses untuk {$slug}.",
                        ],
                    );

                    return [$slug => $permission->id];
                });

            $adminRole = Role::query()->firstOrCreate(
                ['slug' => 'admin'],
                ['name' => 'Admin', 'description' => 'Administrator sistem'],
            );
            $operatorRole = Role::query()->firstOrCreate(
                ['slug' => 'operator-ppdb'],
                ['name' => 'Operator PPDB', 'description' => 'Operator data PPDB dan master umum'],
            );
            $guruRole = Role::query()->firstOrCreate(
                ['slug' => 'guru-kelas'],
                ['name' => 'Guru Kelas', 'description' => 'Guru kelas pengampu e-raport'],
            );
            $kepalaRole = Role::query()->firstOrCreate(
                ['slug' => 'kepala-sekolah'],
                ['name' => 'Kepala Sekolah', 'description' => 'Reviewer dan approver e-raport'],
            );

            $adminRole->permissions()->sync($permissionIdsBySlug->values()->all());

            $operatorRole->permissions()->sync($permissionIdsBySlug
                ->only([
                    'dashboard',
                    'master.ppdb.tahun_ajaran',
                    'master.ppdb.kelas',
                    'master.ppdb.rombel',
                    'master.ppdb.jenis_pembayaran',
                    'master.ppdb.jenis_pendaftaran',
                    'master.ppdb.gelombang_ppdb',
                    'master.ppdb.tahap',
                    'master.ppdb.surat',
                    'master.ppdb.biaya',
                    'master.angket.forms',
                    'master.angket.sections',
                    'master.angket.pertanyaans',
                    'prs.data_prs',
                    'prs.data_siswa',
                    'prs.angket.sudah_lengkap',
                    'prs.angket.belum_lengkap',
                    'prs.angket.sedang_diisi',
                    'settings.profile',
                    'settings.security',
                    'master.ppdb.manage',
                    'master.angket.manage',
                    'prs.manage',
                ])
                ->values()
                ->all());

            $guruRole->permissions()->sync($permissionIdsBySlug
                ->only([
                    'dashboard',
                    'master.eraport.observasis',
                    'master.eraport.raports',
                    'settings.profile',
                    'settings.security',
                    'eraport.observasi.manage',
                    'eraport.raport.manage',
                ])
                ->values()
                ->all());

            $kepalaRole->permissions()->sync($permissionIdsBySlug
                ->only([
                    'dashboard',
                    'master.eraport.raports',
                    'settings.profile',
                    'settings.security',
                    'eraport.raport.validate',
                    'eraport.raport.publish',
                ])
                ->values()
                ->all());
        });
    }
}
