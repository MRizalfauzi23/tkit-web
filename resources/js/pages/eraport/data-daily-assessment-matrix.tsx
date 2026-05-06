import { Head } from '@inertiajs/react';
import { RefreshCw, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dashboard } from '@/routes';

type Props = {
    currentTeam?: { slug: string } | null;
};

type LookupItem = {
    id: number;
    kode?: string | null;
    nama?: string | null;
};

type StudentItem = {
    id: number;
    nomor_pendaftaran?: string | null;
    nama_lengkap?: string | null;
};

type IndikatorItem = {
    id: number;
    kode?: string | null;
    indikator?: string | null;
    aspek?: {
        id: number;
        kode?: string | null;
        nama?: string | null;
    } | null;
};

type MatrixCell = {
    id: number;
    nilai: number | null;
    catatan: string | null;
    hapus?: boolean;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

type MatrixPayload = {
    tanggal_penilaian: string;
    students: StudentItem[];
    indikators: IndikatorItem[];
    values: Record<string, Record<string, MatrixCell>>;
};

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;
    const row = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
    return row ? row.split('=')[1] ?? null : null;
}

function getCsrfHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    const csrfMeta = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');

    if (csrfMeta) {
        headers['X-CSRF-TOKEN'] = csrfMeta;
    }

    const xsrfCookie = getCookie('XSRF-TOKEN');
    if (xsrfCookie) {
        headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie);
    }

    return headers;
}

async function ensureCsrfCookie(): Promise<void> {
    await fetch('/sanctum/csrf-cookie', {
        credentials: 'include',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
    });
}

async function requestApi<T>(url: string, init: RequestInit = {}): Promise<ApiEnvelope<T>> {
    const doFetch = async (): Promise<Response> =>
        fetch(url, {
            credentials: 'include',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                ...getCsrfHeaders(),
                ...(init.headers ?? {}),
            },
            ...init,
        });

    let response = await doFetch();

    if (response.status === 419) {
        await ensureCsrfCookie();
        response = await doFetch();
    }

    const contentType = response.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? ((await response.json()) as ApiEnvelope<T> | { message?: string }) : null;

    if (!response.ok) {
        if (payload && 'message' in payload && payload.message) {
            throw new Error(payload.message);
        }
        throw new Error(
            response.status === 419
                ? 'Sesi keamanan kedaluwarsa. Silakan muat ulang halaman lalu coba simpan lagi.'
                : 'Server mengembalikan respons tidak valid. Silakan coba lagi.',
        );
    }

    if (!payload) {
        throw new Error('Respons server bukan JSON yang valid.');
    }

    return payload as ApiEnvelope<T>;
}

function formatDateISO(value: Date): string {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function dailyAssessmentsPath(teamSlug: string | null): string {
    return teamSlug ? `/${teamSlug}/eraport/daily-assessments` : '/eraport/daily-assessments';
}

export default function EraportDailyAssessmentMatrix({ currentTeam }: Props) {
    const teamSlug = currentTeam?.slug ?? null;
    const [tanggalPenilaian, setTanggalPenilaian] = useState<string>(formatDateISO(new Date()));
    const [kelasId, setKelasId] = useState<string>('');
    const [search, setSearch] = useState<string>('');
    const [kelasOptions, setKelasOptions] = useState<LookupItem[]>([]);
    const [students, setStudents] = useState<StudentItem[]>([]);
    const [indikators, setIndikators] = useState<IndikatorItem[]>([]);
    const [values, setValues] = useState<Record<string, Record<string, MatrixCell>>>({});
    const [studentPage, setStudentPage] = useState<number>(1);
    const [studentLastPage, setStudentLastPage] = useState<number>(1);
    const [loading, setLoading] = useState<boolean>(false);
    const [saving, setSaving] = useState<boolean>(false);
    const [readyToLoad, setReadyToLoad] = useState<boolean>(false);
    const latestMatrixQueryRef = useRef<string>('');

    async function loadKelas(): Promise<void> {
        try {
            const result = await requestApi<LookupItem[]>('/api/v1/master/kelas?per_page=100&page=1');
            setKelasOptions(result.data);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data kelas.');
        }
    }

    async function loadMatrix(nextPage: number = studentPage): Promise<void> {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                tanggal_penilaian: tanggalPenilaian,
                student_page: String(nextPage),
                student_per_page: '12',
            });
            if (kelasId) params.set('kelas_id', kelasId);
            if (search.trim() !== '') params.set('search', search.trim());
            const queryKey = params.toString();
            latestMatrixQueryRef.current = queryKey;

            const result = await requestApi<MatrixPayload>(`/api/v1/eraport/daily-assessments/matrix?${queryKey}`);
            if (latestMatrixQueryRef.current !== queryKey) {
                return;
            }

            setStudents(result.data.students);
            setIndikators(result.data.indikators);
            setValues(result.data.values ?? {});
            setStudentPage(Number(result.meta.student_page ?? 1));
            setStudentLastPage(Number(result.meta.student_last_page ?? 1));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat matrix penilaian harian.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadKelas();

        void ensureCsrfCookie();

        if (typeof window === 'undefined') {
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const queryTanggal = params.get('tanggal_penilaian');
        const queryKelasId = params.get('kelas_id');

        if (queryTanggal) {
            setTanggalPenilaian(queryTanggal);
        }
        if (queryKelasId) {
            setKelasId(queryKelasId);
        }

        setReadyToLoad(true);
    }, []);

    useEffect(() => {
        if (!readyToLoad) {
            return;
        }
        const timeout = window.setTimeout(() => {
            void loadMatrix(1);
        }, 250);
        return () => window.clearTimeout(timeout);
    }, [tanggalPenilaian, kelasId, search, readyToLoad]);

    const handleCellChange = (indikatorId: number, studentId: number, value: string): void => {
        const normalized = value === '' ? null : Number(value);

        setValues((prev) => {
            const next = { ...prev };
            const row = { ...(next[String(indikatorId)] ?? {}) };
            const current = row[String(studentId)] ?? { id: 0, nilai: null, catatan: null };

            row[String(studentId)] = {
                ...current,
                nilai: normalized,
                hapus: normalized === null ? current.id > 0 : false,
            };
            next[String(indikatorId)] = row;

            return next;
        });
    };

    const saveMatrix = async (): Promise<void> => {
        setSaving(true);

        try {
            await ensureCsrfCookie();

            const csrfMeta = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const rows = indikators.map((indikator) => ({
                eraport_indikator_id: indikator.id,
                cells: students.map((student) => ({
                    pendaftar_id: student.id,
                    nilai: values[String(indikator.id)]?.[String(student.id)]?.nilai ?? null,
                    catatan: values[String(indikator.id)]?.[String(student.id)]?.catatan ?? null,
                    hapus: values[String(indikator.id)]?.[String(student.id)]?.hapus ?? false,
                })),
            }));

            const payload = {
                _token: csrfMeta ?? undefined,
                tanggal_penilaian: tanggalPenilaian,
                rows,
            };

            await requestApi<{ upserted: number; deleted: number }>('/api/v1/eraport/daily-assessments/matrix', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            toast.success('Nilai harian berhasil disimpan.');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan nilai harian.');
        } finally {
            setSaving(false);
        }
    };

    const studentHeading = useMemo(
        () =>
            students.map((student) => ({
                id: student.id,
                label: `${student.nomor_pendaftaran ?? '-'} - ${student.nama_lengkap ?? '-'}`,
            })),
        [students],
    );

    return (
        <>
            <Head title="E-Raport - Matrix Penilaian Harian" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <section className="admin-card p-4 sm:p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900">Matrix Penilaian Harian</h1>
                            <p className="mt-1 text-sm text-slate-600">
                                Kolom No dan Indikator tetap, kolom siswa dapat digeser. Isi nilai harian per indikator, lalu simpan.
                            </p>
                        </div>
                        <div className="flex w-full flex-col overflow-hidden rounded-lg shadow-sm ring-1 ring-slate-200/70 sm:inline-flex sm:w-auto sm:flex-row sm:divide-x sm:divide-white/20">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-10 rounded-none border-0 bg-white px-4 text-slate-700 hover:bg-slate-50 sm:min-w-[120px]"
                                onClick={() => {
                                    window.location.href = dailyAssessmentsPath(teamSlug);
                                }}
                            >
                                Kembali
                            </Button>
                            <Button
                                className="h-10 rounded-none border-0 bg-sky-600 px-4 text-white hover:bg-sky-700 sm:min-w-[180px]"
                                onClick={() => void saveMatrix()}
                                disabled={loading || saving || indikators.length === 0 || students.length === 0}
                            >
                                Simpan Nilai Harian
                            </Button>
                            <Button
                                className="h-10 rounded-none border-0 bg-slate-700 px-4 text-white hover:bg-slate-800 sm:min-w-[140px]"
                                onClick={() => void loadMatrix(studentPage)}
                                disabled={loading || saving}
                            >
                                <RefreshCw className="mr-1 h-4 w-4" />
                                Muat Ulang
                            </Button>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
                        <div className="space-y-2">
                            <Label>Tanggal Penilaian</Label>
                            <Input type="date" className="h-11 w-full" value={tanggalPenilaian} onChange={(e) => setTanggalPenilaian(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Kelas</Label>
                            <Select value={kelasId || '__empty__'} onValueChange={(value) => setKelasId(value === '__empty__' ? '' : value)}>
                                <SelectTrigger className="h-11 w-full">
                                    <SelectValue placeholder="Semua kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__empty__">Semua kelas</SelectItem>
                                    {kelasOptions.map((kelas) => (
                                        <SelectItem key={kelas.id} value={String(kelas.id)}>
                                            {`${kelas.kode ?? '-'} - ${kelas.nama ?? '-'}`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Cari Siswa</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                                <Input value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 w-full pl-9" placeholder="Nama / nomor pendaftaran" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-[980px] table-auto border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                                    <th className="sticky left-0 top-0 z-30 w-16 border-b border-r bg-slate-50 px-3 py-3 text-left">No</th>
                                    <th className="sticky left-16 top-0 z-30 min-w-[320px] border-b border-r bg-slate-50 px-3 py-3 text-left">Indikator</th>
                                    {studentHeading.map((student) => (
                                        <th key={student.id} className="min-w-[220px] border-b border-r bg-slate-50 px-2 py-3 text-left normal-case">
                                            {student.label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td className="px-3 py-5 text-center text-slate-500" colSpan={2 + Math.max(1, students.length)}>
                                            Memuat data matrix...
                                        </td>
                                    </tr>
                                ) : indikators.length === 0 ? (
                                    <tr>
                                        <td className="px-3 py-5 text-center text-slate-500" colSpan={2 + Math.max(1, students.length)}>
                                            Belum ada indikator.
                                        </td>
                                    </tr>
                                ) : (
                                    indikators.map((indikator, index) => (
                                        <tr key={indikator.id} className="odd:bg-white even:bg-slate-50/40">
                                            <td className="sticky left-0 z-20 border-b border-r bg-white px-3 py-2">{index + 1}</td>
                                            <td className="sticky left-16 z-20 border-b border-r bg-white px-3 py-2 min-w-[320px]">
                                                <p className="text-xs text-slate-500">{indikator.kode ?? '-'}</p>
                                                <p className="font-medium text-slate-800">{indikator.indikator ?? '-'}</p>
                                            </td>
                                            {students.map((student) => {
                                                const cell = values[String(indikator.id)]?.[String(student.id)];
                                                return (
                                                    <td key={`${indikator.id}-${student.id}`} className="border-b border-r px-2 py-2 text-center">
                                                        <Input
                                                            type="number"
                                                            min={1}
                                                            max={4}
                                                            value={cell?.nilai ?? ''}
                                                            onChange={(event) => handleCellChange(indikator.id, student.id, event.target.value)}
                                                            className="mx-auto h-9 w-20 rounded-md border-slate-300 px-2 text-center text-sm"
                                                            placeholder="-"
                                                        />
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-3 flex flex-col gap-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            Halaman siswa {studentPage} / {studentLastPage}
                        </p>
                        <div className="grid grid-cols-2 overflow-hidden rounded-md shadow-sm ring-1 ring-slate-200/70 sm:inline-flex sm:grid-cols-none sm:divide-x sm:divide-white/20">
                            <Button
                                type="button"
                                className="h-9 rounded-none border-0 bg-slate-700 px-3 text-white hover:bg-slate-800"
                                disabled={loading || studentPage <= 1}
                                onClick={() => void loadMatrix(studentPage - 1)}
                            >
                                Siswa Sebelumnya
                            </Button>
                            <Button
                                type="button"
                                className="h-9 rounded-none border-0 bg-slate-700 px-3 text-white hover:bg-slate-800"
                                disabled={loading || studentPage >= studentLastPage}
                                onClick={() => void loadMatrix(studentPage + 1)}
                            >
                                Siswa Berikutnya
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

EraportDailyAssessmentMatrix.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'E-Raport',
            href: props.currentTeam ? `/${props.currentTeam.slug}/eraport/aspeks` : '/eraport/aspeks',
        },
        {
            title: 'Matrix Penilaian Harian',
            href: props.currentTeam ? `/${props.currentTeam.slug}/eraport/daily-assessments/matrix` : '/eraport/daily-assessments/matrix',
        },
    ],
});
