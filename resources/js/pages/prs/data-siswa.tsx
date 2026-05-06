import { Head, Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { dashboard } from '@/routes';

type Props = {
    currentTeam?: { slug: string } | null;
};

type StudentItem = {
    id: number;
    nomor_pendaftaran?: string | null;
    nama_lengkap?: string | null;
    usia?: string | null;
    kelas?: { nama?: string | null } | null;
    user?: { username?: string | null } | null;
    status_seleksi?: string | null;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') {
        return null;
    }
    const row = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
    return row ? row.split('=')[1] ?? null : null;
}

async function requestApi<T>(url: string): Promise<ApiEnvelope<T>> {
    const response = await fetch(url, {
        credentials: 'include',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
        },
    });

    const payload = (await response.json()) as ApiEnvelope<T> | { message?: string };
    if (!response.ok) {
        throw new Error('message' in payload && payload.message ? payload.message : 'Gagal memuat data siswa.');
    }

    return payload as ApiEnvelope<T>;
}

export default function PrsDataSiswa({ currentTeam }: Props) {
    const [items, setItems] = useState<StudentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [searchValue, setSearchValue] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setSearchValue(searchInput.trim().toLowerCase());
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [searchInput]);

    useEffect(() => {
        async function loadData(): Promise<void> {
            setLoading(true);
            try {
                const result = await requestApi<StudentItem[]>(`/api/v1/master/siswas?per_page=20&page=${page}`);
                setItems(result.data);
                setLastPage(Number(result.meta.last_page ?? 1));
            } catch (error) {
                toast.error(error instanceof Error ? error.message : 'Gagal memuat data siswa.');
            } finally {
                setLoading(false);
            }
        }

        void loadData();
    }, [page]);

    const filteredItems = useMemo(() => {
        if (!searchValue) {
            return items;
        }

        return items.filter((item) => {
            const nomor = String(item.nomor_pendaftaran ?? '').toLowerCase();
            const nama = String(item.nama_lengkap ?? '').toLowerCase();
            const username = String(item.user?.username ?? '').toLowerCase();
            return nomor.includes(searchValue) || nama.includes(searchValue) || username.includes(searchValue);
        });
    }, [items, searchValue]);

    return (
        <>
            <Head title="PRS - Data Siswa" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <section className="admin-card p-4 sm:p-6">
                    <div>
                        <h1 className="text-2xl font-semibold text-slate-900">Data Siswa</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Daftar siswa aktif berdasarkan role akun <span className="font-semibold">siswa</span>.
                        </p>
                    </div>

                    <div className="mt-4 flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                        <Search className="h-4 w-4 text-slate-400" />
                        <Input
                            value={searchInput}
                            onChange={(event) => setSearchInput(event.target.value)}
                            placeholder="Cari no pendaftaran, nama, atau username..."
                            className="h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
                        />
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50">
                                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                                    <th className="px-3 py-3">No</th>
                                    <th className="px-3 py-3">No Pendaftaran</th>
                                    <th className="px-3 py-3">Username</th>
                                    <th className="px-3 py-3">Nama</th>
                                    <th className="px-3 py-3">Usia</th>
                                    <th className="px-3 py-3">Kelas</th>
                                    <th className="px-3 py-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {loading ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={7}>
                                            Memuat data siswa...
                                        </td>
                                    </tr>
                                ) : filteredItems.length === 0 ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={7}>
                                            Tidak ada data siswa.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredItems.map((item, index) => (
                                        <tr key={item.id}>
                                            <td className="px-3 py-3 text-slate-600">{(page - 1) * 20 + index + 1}</td>
                                            <td className="px-3 py-3">{item.nomor_pendaftaran ?? '-'}</td>
                                            <td className="px-3 py-3">{item.user?.username ?? '-'}</td>
                                            <td className="px-3 py-3 font-medium text-slate-800">{item.nama_lengkap ?? '-'}</td>
                                            <td className="px-3 py-3">{item.usia ?? '-'}</td>
                                            <td className="px-3 py-3">{item.kelas?.nama ?? '-'}</td>
                                            <td className="px-3 py-3">
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={currentTeam ? `/${currentTeam.slug}/prs/data-prs/${item.id}` : `/prs/data-prs/${item.id}`}>
                                                        Detail
                                                    </Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <span className="text-sm text-slate-600">Halaman {page} dari {lastPage}</span>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((prev) => prev - 1)}>
                                Sebelumnya
                            </Button>
                            <Button variant="outline" size="sm" disabled={page >= lastPage || loading} onClick={() => setPage((prev) => prev + 1)}>
                                Berikutnya
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

PrsDataSiswa.layout = (page: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: page.currentTeam ? dashboard(page.currentTeam.slug) : '/',
        },
        {
            title: 'PRS',
        },
        {
            title: 'Data Siswa',
            href: page.currentTeam ? `/${page.currentTeam.slug}/prs/data-siswa` : '/prs/data-siswa',
        },
    ],
});
