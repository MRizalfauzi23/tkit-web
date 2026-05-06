import { Head, router } from '@inertiajs/react';
import { Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Props = {
    currentTeam?: { slug: string } | null;
};

type SummaryItem = {
    tanggal_penilaian: string;
    kelas_id: number;
    kelas_names: string;
    guru_names: string;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

type LookupItem = {
    id: number;
    kode?: string | null;
    nama?: string | null;
};

type UserOption = {
    id: number;
    name?: string | null;
    email?: string | null;
    role?: string | null;
};

type SummariesResponse = {
    data: SummaryItem[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
};

const PER_PAGE = 15;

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
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
        },
    });

    const payload = (await response.json()) as ApiEnvelope<T> | { message?: string };

    if (!response.ok) {
        throw new Error('message' in payload && payload.message ? payload.message : 'Gagal memuat data.');
    }

    return payload as ApiEnvelope<T>;
}

function formatDateLocale(dateString: string): string {
    return new Date(dateString).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

function dashboard(teamSlug: string): string {
    return `/${teamSlug}/dashboard`;
}

function matrixPath(teamSlug: string | null, params: Record<string, string>): string {
    const base = teamSlug ? `/${teamSlug}/eraport/daily-assessments/matrix` : '/eraport/daily-assessments/matrix';
    const query = new URLSearchParams(params).toString();

    return query ? `${base}?${query}` : base;
}

export default function EraportDataDailyAssessments({ currentTeam }: Props) {
    const [summaries, setSummaries] = useState<SummaryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [kelasOptions, setKelasOptions] = useState<LookupItem[]>([]);
    const [guruOptions, setGuruOptions] = useState<UserOption[]>([]);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [createTanggal, setCreateTanggal] = useState<string>(new Date().toISOString().split('T')[0]);
    const [createKelasId, setCreateKelasId] = useState<string>('');
    const [createGuruId, setCreateGuruId] = useState<string>('');
    const [pendingSummaries, setPendingSummaries] = useState<SummaryItem[]>([]);

    const teamSlug = currentTeam?.slug ?? null;

    const loadSummaries = useCallback(async (nextPage: number): Promise<void> => {
        setLoading(true);

        try {
            const params = new URLSearchParams({ page: String(nextPage), per_page: String(PER_PAGE) });
            const result = await requestApi<SummariesResponse>(`/api/v1/eraport/daily-assessments/summaries?${params}`);
            const summaryItems = Array.isArray(result.data.data)
                ? result.data.data
                : Array.isArray(result.data)
                ? result.data
                : [];

            setSummaries(summaryItems);
            setPage(Number(result.data.meta?.current_page ?? 1));
            setLastPage(Number(result.data.meta?.last_page ?? 1));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat ringkasan penilaian harian.');
        } finally {
            setLoading(false);
        }
    }, []);

    function handleRowClick(summary: SummaryItem): void {
        router.visit(
            matrixPath(teamSlug, {
                tanggal_penilaian: summary.tanggal_penilaian,
                kelas_id: String(summary.kelas_id),
            }),
        );
    }

    function handleNew(): void {
        setCreateTanggal(new Date().toISOString().split('T')[0]);
        setCreateKelasId('');
        setCreateGuruId('');
        setCreateDialogOpen(true);
    }

    async function loadKelas(): Promise<void> {
        try {
            const result = await requestApi<LookupItem[]>('/api/v1/master/kelas?per_page=100&page=1');
            setKelasOptions(result.data);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data kelas.');
        }
    }

    async function loadGuru(): Promise<void> {
        try {
            const result = await requestApi<UserOption[]>('/api/v1/master/users?per_page=200&page=1');
            const normalized = result.data.map((user) => ({
                ...user,
                role: String(user.role ?? '').toLowerCase().trim(),
            }));

            const guruOnly = normalized.filter((user) => user.role === 'guru');
            const fallbackNonPendaftar = normalized.filter((user) => user.role !== 'pendaftar');

            setGuruOptions(guruOnly.length > 0 ? guruOnly : fallbackNonPendaftar);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data wali kelas.');
        }
    }

    function handleCreateSubmit(): void {
        if (!createKelasId) {
            toast.error('Pilih kelas terlebih dahulu.');

            return;
        }

        if (!createGuruId) {
            toast.error('Pilih wali kelas terlebih dahulu.');

            return;
        }

        const kelasOption = kelasOptions.find((kelas) => String(kelas.id) === createKelasId);
        const guruOption = guruOptions.find((guru) => String(guru.id) === createGuruId);
        const newSummary: SummaryItem = {
            tanggal_penilaian: createTanggal,
            kelas_id: Number(createKelasId),
            kelas_names: kelasOption ? `${kelasOption.kode ?? '-'} - ${kelasOption.nama ?? '-'}` : '- ',
            guru_names: (guruOption?.name ?? '').trim() || '-',
        };

        setPendingSummaries((previous) => {
            const exists = previous.some(
                (item) => item.tanggal_penilaian === newSummary.tanggal_penilaian && item.kelas_id === newSummary.kelas_id,
            );

            if (exists) {
                return previous;
            }

            return [newSummary, ...previous];
        });

        setCreateDialogOpen(false);
    }

    useEffect(() => {
        async function init(): Promise<void> {
            await Promise.all([loadKelas(), loadGuru()]);
        }

        void init();

        const timeout = window.setTimeout(() => {
            void loadSummaries(1);
        }, 0);

        return () => window.clearTimeout(timeout);
    }, [loadSummaries]);

    const mergedSummaries = useMemo(() => {
        const seen = new Set<string>();
        const result: SummaryItem[] = [];

        for (const summary of pendingSummaries) {
            const key = `${summary.tanggal_penilaian}-${summary.kelas_id}`;
            seen.add(key);
            result.push(summary);
        }

        for (const summary of summaries) {
            const key = `${summary.tanggal_penilaian}-${summary.kelas_id}`;

            if (!seen.has(key)) {
                seen.add(key);
                result.push(summary);
            }
        }

        return result;
    }, [pendingSummaries, summaries]);

    const hasSummaries = mergedSummaries.length > 0;

    return (
        <>
            <Head title="E-Raport - Penilaian Harian" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <section className="admin-card p-4 sm:p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900">Penilaian Harian E-Raport</h1>
                            <p className="mt-1 text-sm text-slate-600">
                                Daftar tanggal penilaian dengan wali kelas dan kelas. Tambah data baru, lalu isi nilai harian per indikator.
                            </p>
                        </div>

                        <div className="flex w-full flex-col overflow-hidden rounded-lg shadow-sm ring-1 ring-slate-200/70 sm:inline-flex sm:w-auto sm:flex-row sm:divide-x sm:divide-white/20">
                            <Button className="h-10 rounded-none border-0 bg-green-600 px-4 text-white  sm:min-w-[180px]" onClick={handleNew}>
                                <Plus className="mr-1 h-4 w-4" />
                                Tambah Penilaian
                            </Button>

                            <Button
                                className="h-10 rounded-none border-0 bg-blue-700 px-4 text-white hover:bg-slate-800 sm:min-w-[140px]"
                                onClick={() => void loadSummaries(page)}
                                disabled={loading}
                            >
                                <RefreshCw className="mr-1 h-4 w-4" />
                               
                            </Button>
                        </div>
                    </div>

                    <Card className="mt-6 border-0 bg-transparent shadow-none">
                        <CardContent className="p-0">
                            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                                <DialogContent className="w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-0 shadow-xl sm:max-w-xl">
                                    <DialogHeader className="space-y-2 border-b border-slate-100 bg-slate-50/60 px-6 pt-6 pb-5">
                                        <DialogTitle className="text-xl font-bold text-slate-900">Tambah Penilaian Harian</DialogTitle>
                                        <DialogDescription className="text-sm text-slate-600">
                                            Pilih tanggal dan kelas untuk memulai pengisian nilai harian.
                                        </DialogDescription>
                                    </DialogHeader>

                                    <div className="space-y-5 px-6 py-6">
                                        <div className="space-y-2.5">
                                            <Label htmlFor="tanggal_penilaian" className="text-sm font-semibold text-slate-800">
                                                Tanggal Penilaian
                                            </Label>
                                            <Input
                                                id="tanggal_penilaian"
                                                type="date"
                                                className="h-11 w-full rounded-lg border-slate-300 bg-white focus-visible:ring-2 focus-visible:ring-sky-500/40"
                                                value={createTanggal}
                                                onChange={(event) => setCreateTanggal(event.target.value)}
                                            />
                                        </div>

                                        <div className="space-y-2.5">
                                            <Label htmlFor="kelas_id" className="text-sm font-semibold text-slate-800">
                                                Kelas
                                            </Label>
                                            <Select
                                                value={createKelasId || '__empty__'}
                                                onValueChange={(value) => setCreateKelasId(value === '__empty__' ? '' : value)}
                                            >
                                                <SelectTrigger
                                                    id="kelas_id"
                                                    className="h-11 w-full rounded-lg border-slate-300 bg-white focus:ring-2 focus:ring-sky-500/40"
                                                >
                                                    <SelectValue placeholder="Pilih kelas" />
                                                </SelectTrigger>
                                                <SelectContent className="max-h-72">
                                                    <SelectItem value="__empty__">Pilih kelas</SelectItem>
                                                    {kelasOptions.map((kelas) => (
                                                        <SelectItem key={kelas.id} value={String(kelas.id)}>
                                                            {`${kelas.kode ?? '-'} - ${kelas.nama ?? '-'}`}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2.5">
                                            <Label htmlFor="wali_kelas" className="text-sm font-semibold text-slate-800">
                                                Wali Kelas
                                            </Label>
                                            <Select
                                                value={createGuruId || '__empty__'}
                                                onValueChange={(value) => setCreateGuruId(value === '__empty__' ? '' : value)}
                                            >
                                                <SelectTrigger
                                                    id="wali_kelas"
                                                    className="h-11 w-full rounded-lg border-slate-300 bg-white focus:ring-2 focus:ring-sky-500/40"
                                                >
                                                    <SelectValue placeholder="Pilih wali kelas" />
                                                </SelectTrigger>
                                                <SelectContent className="max-h-72" side="top">
                                                    <SelectItem value="__empty__">Pilih wali kelas</SelectItem>
                                                    {guruOptions.map((guru) => (
                                                        <SelectItem key={guru.id} value={String(guru.id)}>
                                                            {guru.name ?? guru.email ?? `User ${guru.id}`}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-5">
                                        <DialogClose asChild>
                                            <Button variant="outline" className="h-10 rounded-lg border-slate-300 px-4">
                                                Batal
                                            </Button>
                                        </DialogClose>
                                        <Button
                                            className="h-10 rounded-lg border-0 bg-sky-600 px-5 font-semibold text-white hover:bg-sky-700"
                                            onClick={handleCreateSubmit}
                                        >
                                            Lanjutkan
                                        </Button>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <div className="overflow-x-auto">
                                    <table className="min-w-[760px] w-full border-collapse text-sm">
                                        <thead>
                                            <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                                                <th className="w-20 border-b border-slate-200 px-4 py-3 text-center font-semibold">No</th>
                                                <th className="border-b border-slate-200 px-4 py-3 text-left font-semibold">Tanggal</th>
                                                <th className="border-b border-slate-200 px-4 py-3 text-left font-semibold">Wali Kelas</th>
                                                <th className="border-b border-slate-200 px-4 py-3 text-left font-semibold">Kelas</th>
                                                <th className="w-40 border-b border-slate-200 px-4 py-3 text-left font-semibold">Aksi</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td className="px-4 py-10 text-center text-slate-500" colSpan={5}>
                                                        Memuat ringkasan...
                                                    </td>
                                                </tr>
                                            ) : !hasSummaries ? (
                                                <tr>
                                                    <td className="px-4 py-12 text-center" colSpan={5}>
                                                        <div className="mx-auto flex max-w-md flex-col items-center gap-2 text-slate-500">
                                                            <p className="text-sm">Belum ada data penilaian harian.</p>
                                                            <Button
                                                                variant="link"
                                                                className="h-auto p-0 text-sm font-semibold"
                                                                onClick={handleNew}
                                                            >
                                                                Buat sekarang
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : (
                                                mergedSummaries.map((summary, index) => (
                                                    <tr key={`${summary.tanggal_penilaian}-${summary.kelas_id}`} className="border-b border-slate-100 transition-colors hover:bg-sky-50/40">
                                                        <td className="px-4 py-3 text-center tabular-nums text-slate-600">
                                                            {(page - 1) * PER_PAGE + index + 1}
                                                        </td>
                                                        <td className="px-4 py-3 font-medium text-slate-800">
                                                            {formatDateLocale(summary.tanggal_penilaian)}
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-700">{summary.guru_names || '-'}</td>
                                                        <td className="px-4 py-3 text-slate-700">
                                                            <span className="block max-w-md truncate">{summary.kelas_names || '-'}</span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <Button
                                                                size="sm"
                                                                className="h-8 rounded-md border-0 bg-green-700 px-3 text-white hover:bg-slate-800"
                                                                onClick={() => handleRowClick(summary)}
                                                            >
                                                                Input Nilai
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                            </div>

                            {lastPage > 1 && (
                                <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <span className="text-sm text-slate-600">
                                        Halaman {page} dari {lastPage}
                                    </span>

                                    <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
                                        <Button
                                            className="h-9 rounded-md border-0 bg-slate-700 px-3 text-white hover:bg-slate-800"
                                            disabled={page <= 1}
                                            onClick={() => void loadSummaries(page - 1)}
                                        >
                                            Sebelumnya
                                        </Button>

                                        <Button
                                            className="h-9 rounded-md border-0 bg-slate-700 px-3 text-white hover:bg-slate-800"
                                            disabled={page >= lastPage}
                                            onClick={() => void loadSummaries(page + 1)}
                                        >
                                            Selanjutnya
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );
}

EraportDataDailyAssessments.layout = (page: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: page.currentTeam ? dashboard(page.currentTeam.slug) : '/',
        },
        {
            title: 'E-Raport',
            href: page.currentTeam ? `/${page.currentTeam.slug}/eraport/aspeks` : '/eraport/aspeks',
        },
        {
            title: 'Penilaian Harian',
        },
    ],
});
