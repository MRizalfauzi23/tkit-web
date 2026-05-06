<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class PermissionMenuCleanupSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = Permission::query()->orderBy('id')->get();

        foreach ($permissions as $permission) {
            $slug = (string) $permission->slug;
            $isAction = $this->isActionPermission($slug);
            $meta = $this->resolveMeta($slug);

            $permission->fill([
                'header' => $meta['header'],
                'menu' => $meta['menu'],
                'submenu' => $meta['submenu'],
                'page_name' => $meta['page_name'],
                'name' => implode(' / ', array_filter([$meta['header'], $meta['menu'], $meta['submenu'], $meta['page_name']])),
                'url' => $meta['url'],
                'sidebar' => $isAction ? false : $meta['sidebar'],
                'status' => true,
            ])->save();
        }

        // Apply proper order values to ensure correct sidebar ordering
        $this->applyHeaderOrderValues();
        
        // Then apply the order_after chain for sub-item ordering
        $this->applyOrderAfterChain();
    }

    private function isActionPermission(string $slug): bool
    {
        return Str::endsWith($slug, ['.manage', '.validate', '.publish']);
    }

    /**
     * @return array{
     *   header:string,menu:string,submenu:string|null,page_name:string,url:string|null,sidebar:bool
     * }
     */
    private function resolveMeta(string $slug): array
    {
        $map = [
            'dashboard' => ['Dashboard', 'Dashboard', null, 'Dashboard', '/dashboard', true],

            'master.ppdb.tahun_ajaran' => ['Master PRS', 'Master Data', null, 'Tahun Ajaran', '/master/tahun-ajaran', true],
            'master.ppdb.kelas' => ['Master PRS', 'Master Data', null, 'Kelas', '/master/kelas', true],
            'master.ppdb.rombel' => ['Master PRS', 'Master Data', null, 'Rombel', '/master/rombel', true],
            'master.ppdb.jenis_pembayaran' => ['Master PRS', 'Master Data', null, 'Jenis Pembayaran', '/master/jenis-pembayaran', true],
            'master.ppdb.jenis_pendaftaran' => ['Master PRS', 'Master Data', null, 'Jenis Pendaftaran', '/master/jenis-pendaftaran', true],
            'master.ppdb.gelombang_ppdb' => ['Master PRS', 'Master Data', null, 'Gelombang PRS', '/master/gelombang-ppdb', true],
            'master.ppdb.tahap' => ['Master PRS', 'Master Data', null, 'Tahap', '/master/tahap', true],
            'master.ppdb.surat' => ['Master PRS', 'Master Data', null, 'Surat', '/master/surat', true],
            'master.ppdb.biaya' => ['Master PRS', 'Master Data', null, 'Biaya Pendaftaran', '/master/biaya', true],

            'master.angket.forms' => ['Master', 'Angket', null, 'Master Angket Form', '/master/angket/forms', true],
            'master.angket.sections' => ['Master', 'Angket', null, 'Master Angket Section', '/master/angket/sections', true],
            'master.angket.pertanyaans' => ['Master', 'Angket', null, 'Master Angket Pertanyaan', '/master/angket/pertanyaans', true],

            'prs.data_prs' => ['Operasional PRS', 'PRS', null, 'Data PRS', '/prs/data-prs', true],
            'prs.data_siswa' => ['Operasional PRS', 'PRS', null, 'Data Siswa', '/prs/data-siswa', true],
            'prs.angket.sudah_lengkap' => ['Operasional PRS', 'PRS & Angket', 'Data Angket', 'Sudah Lengkap', '/prs/data-angket?status=sudah_lengkap', true],
            'prs.angket.belum_lengkap' => ['Operasional PRS', 'PRS & Angket', 'Data Angket', 'Belum Lengkap', '/prs/data-angket?status=belum_lengkap', true],
            'prs.angket.sedang_diisi' => ['Operasional PRS', 'PRS & Angket', 'Data Angket', 'Sedang Mengisi', '/prs/data-angket?status=sedang_diisi', true],

            'master.eraport.aspeks' => ['Eraport', 'Eraport', null, 'Aspek', '/eraport/aspeks', true],
            'master.eraport.indikators' => ['Eraport', 'Eraport', null, 'Indikator', '/eraport/indikators', true],
            'master.eraport.skala_capaians' => ['Eraport', 'Eraport', null, 'Skala Capaian', '/eraport/skala-capaians', true],
            'master.eraport.observasis' => ['Eraport', 'Raport', null, 'Observasi', '/eraport/observasis', true],
            'master.eraport.raports' => ['Eraport', 'Raport', null, 'Cetak Raport', '/eraport/raports', true],

            'master.website.setting' => ['Master', 'Website', null, 'Setting Website', '/master/website/setting', true],
            'master.website.informasi_pendaftaran' => ['Master', 'Website', null, 'Informasi Pendaftaran', '/master/website/informasi-pendaftaran', true],
            'master.website.testimoni' => ['Master', 'Website', null, 'Testimoni', '/master/website/testimoni', true],
            'master.website.sarana_prasana' => ['Master', 'Website', null, 'Sarana Prasarana', '/master/website/sarana-prasana', true],
            'master.website.galeri_sekolah' => ['Master', 'Website', null, 'Galeri Sekolah', '/master/website/galeri-sekolah', true],

            'access.users' => ['Access', 'Users', null, 'Access Users', '/master/users', true],
            'access.roles' => ['Access', 'Roles', null, 'Access Roles', '/master/roles', true],
            'access.permissions' => ['Access', 'Permissions', null, 'Access Permissions', '/master/permissions', true],

            'settings.data_sekolah' => ['Settings', 'Pengaturan Sistem', null, 'Data Sekolah', '/master/data-sekolah', true],
            'settings.eraport' => ['Settings', 'Pengaturan Sistem', null, 'Setting Eraport', '/master/setting-eraport', true],
            'settings.midtrans' => ['Settings', 'Pengaturan Sistem', null, 'Setting Midtrans', '/master/setting-midtrans', true],
            'settings.fcm' => ['Settings', 'Pengaturan Sistem', null, 'Setting FCM', '/master/setting-fcm', true],
            'settings.profile' => ['Settings', 'Akses & Keamanan', null, 'Profil Admin', '/settings/profile', true],
            'settings.security' => ['Settings', 'Akses & Keamanan', null, 'Keamanan', '/settings/security', true],
            'settings.teams' => ['Settings', 'Akses & Keamanan', null, 'Tim & Akses', '/settings/teams', true],
        ];

        if (isset($map[$slug])) {
            [$header, $menu, $submenu, $pageName, $url, $sidebar] = $map[$slug];

            return [
                'header' => $header,
                'menu' => $menu,
                'submenu' => $submenu,
                'page_name' => $pageName,
                'url' => $url,
                'sidebar' => $sidebar,
            ];
        }

        $segments = explode('.', $slug);

        return [
            'header' => Str::title($segments[0] ?? 'Lainnya'),
            'menu' => Str::title(str_replace('_', ' ', $segments[1] ?? 'Menu')),
            'submenu' => isset($segments[2]) ? Str::title(str_replace('_', ' ', $segments[2])) : null,
            'page_name' => Str::title(str_replace(['.', '_'], ' ', $slug)),
            'url' => Str::startsWith((string) $slug, '-') ? null : '/'.str_replace('.', '/', $slug),
            'sidebar' => true,
        ];
    }

    /**
     * Apply header_order values directly to ensure proper header sorting.
     * This is critical for proper sidebar header grouping order.
     */
    private function applyHeaderOrderValues(): void
    {
        // Header order values - lower number = appears first
        $headerOrderMap = [
            'Dashboard' => 1,
            'Operasional PRS' => 2,
            'Master PRS' => 3,
            'Eraport' => 4,
            'Master' => 5,
            'Settings' => 6,
            'Access' => 7,
            'Lainnya' => 99,
        ];

        $menus = [
            'Dashboard' => 1,
            'PRS' => 2,
            'Master Data' => 3,
            'Eraport' => 4,
            'Raport' => 5,
            'Angket' => 6,
            'Website' => 7,
            'Users' => 8,
            'Roles' => 9,
            'Permissions' => 10,
            'Pengaturan Sistem' => 11,
            'Akses & Keamanan' => 12,
            'Menu' => 13,
        ];

        // Update all sidebar permissions with proper order values
        $permissions = Permission::query()
            ->where('sidebar', true)
            ->where('status', true)
            ->whereNotNull('url')
            ->where('url', '!=', '')
            ->where('url', '!=', '-')
            ->get();

        foreach ($permissions as $permission) {
            $headerOrder = $headerOrderMap[$permission->header] ?? 50;
            $menuOrder = $menus[$permission->menu] ?? 50;
            
            $permission->header_order = $headerOrder;
            $permission->menu_order = $menuOrder;
            $permission->submenu_order = 1;
            $permission->page_order = (int) $permission->id;
            $permission->save();
        }
    }

    private function applyOrderAfterChain(): void
    {
        // Header priorities for sorting - lower number = appears first in sidebar
        $headerPriority = [
            'Dashboard' => 1,
            'Operasional PRS' => 2,
            'Master PRS' => 3,
            'Eraport' => 4,
            'Master' => 5,
            'Settings' => 6,
            'Access' => 7,
            'Lainnya' => 99,
        ];

        $items = Permission::query()
            ->where('sidebar', true)
            ->where('status', true)
            ->whereNotNull('url')
            ->where('url', '!=', '')
            ->where('url', '!=', '-')
            ->orderBy('header_order')
            ->orderBy('menu_order')
            ->orderBy('submenu_order')
            ->orderBy('page_order')
            ->orderBy('id')
            ->get();

        // Group by header | menu | submenu
        $sorted = $items->sortBy(function (Permission $permission) use ($headerPriority): array {
            $header = (string) ($permission->header ?? 'Lainnya');

            return [
                $headerPriority[$header] ?? 50,
                (int) $permission->header_order,
                (int) $permission->menu_order,
                strtolower((string) ($permission->submenu ?? '')),
                strtolower((string) ($permission->page_name ?? '')),
                (int) $permission->id,
            ];
        })->values();

        $groups = $sorted->groupBy(function (Permission $permission): string {
            return implode('|', [
                (string) $permission->header,
                (string) $permission->menu,
                (string) ($permission->submenu ?? ''),
            ]);
        });

        foreach ($groups as $groupItems) {
            $this->chainGroupItems($groupItems);
        }
    }

    /**
     * @param  Collection<int, Permission>  $items
     */
    private function chainGroupItems(Collection $items): void
    {
        $previousId = null;

        foreach ($items as $item) {
            $item->order_after_id = $previousId;
            $item->save();
            $previousId = (int) $item->id;
        }
    }
}
