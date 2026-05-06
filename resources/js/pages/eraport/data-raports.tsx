import { Head } from '@inertiajs/react';
import { CheckCircle2, FileCheck2, Pencil, Plus, Printer, RotateCcw, Save, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';

type Props = {
    currentTeam?: { slug: string } | null;
};

type LookupOption = {
    id: number;
    label: string;
};

type MasterItem = {
    id: number;
    kode?: string | null;
    nama?: string | null;
    nomor_pendaftaran?: string | null;
    nama_lengkap?: string | null;
    indikator?: string | null;
    nilai?: number | null;
    min_nilai?: number | null;
    max_nilai?: number | null;
    urutan?: number | null;
};

type RaportDetail = {
    id?: number;
    eraport_indikator_id: number;
    eraport_skala_capaian_id: number | null;
    nilai?: number | null;
    narasi: string | null;
    urutan: number;
    indikator?: {
        id: number;
        kode?: string | null;
        indikator?: string | null;
    } | null;
    skala_capaian?: {
        id: number;
        kode?: string | null;
        nama?: string | null;
    } | null;
    skalaCapaian?: {
        id: number;
        kode?: string | null;
        nama?: string | null;
    } | null;
};

type RaportItem = {
    id: number;
    pendaftar_id: number;
    tahun_ajaran_id: number;
    kelas_id: number | null;
    semester: number;
    status: 'draft' | 'draft_wali_kelas' | 'submitted_wali_kelas' | 'validated' | 'published';
    catatan_wali_kelas: string | null;
    catatan_kepala_sekolah: string | null;
    berat_badan?: number | string | null;
    tinggi_badan?: number | null;
    kehadiran_sakit?: number | null;
    kehadiran_izin?: number | null;
    kehadiran_alpha?: number | null;
    updated_at?: string | null;
    pendaftar?: {
        nomor_pendaftaran?: string | null;
        nama_lengkap?: string | null;
    } | null;
    tahun_ajaran?: {
        kode?: string | null;
        nama?: string | null;
    } | null;
    kelas?: {
        kode?: string | null;
        nama?: string | null;
    } | null;
    details_count?: number;
    details?: RaportDetail[];
    sync_start_month?: string | null;
    sync_months_count?: number | null;
    sync_period_start_date?: string | null;
    sync_period_end_date?: string | null;
    synced_from_daily_at?: string | null;
};

type DetailFormRow = {
    eraport_indikator_id: string;
    eraport_skala_capaian_id: string;
    nilai: string;
    narasi: string;
    urutan: number;
};

type RaportForm = {
    pendaftar_id: string;
    tahun_ajaran_id: string;
    kelas_id: string;
    catatan_wali_kelas: string;
    catatan_kepala_sekolah: string;
    berat_badan: string;
    tinggi_badan: string;
    kehadiran_sakit: string;
    kehadiran_izin: string;
    kehadiran_alpha: string;
    details: DetailFormRow[];
};

type FilterState = {
    search: string;
    tahun_ajaran_id: string;
    kelas_id: string;
    status: string;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

type SkalaRange = {
    id: number;
    nilai: number | null;
    urutan: number;
};

type PaginationState = {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
};

const defaultPagination: PaginationState = {
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
};

const defaultForm: RaportForm = {
    pendaftar_id: '',
    tahun_ajaran_id: '',
    kelas_id: '',
    catatan_wali_kelas: '',
    catatan_kepala_sekolah: '',
    berat_badan: '',
    tinggi_badan: '',
    kehadiran_sakit: '',
    kehadiran_izin: '',
    kehadiran_alpha: '',
    details: [],
};

const defaultFilters: FilterState = {
    search: '',
    tahun_ajaran_id: '',
    kelas_id: '',
    status: '',
};

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') {
        return null;
    }

    const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));

    return cookie ? cookie.split('=')[1] ?? null : null;
}

async function requestApi<T>(url: string, options: RequestInit = {}): Promise<ApiEnvelope<T>> {
    const response = await fetch(url, {
        credentials: 'include',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
            ...options.headers,
        },
        ...options,
    });

    const payload = (await response.json()) as
        | ApiEnvelope<T>
        | { message?: string };

    if (!response.ok) {
        throw new Error(
            payload && 'message' in payload && payload.message
                ? payload.message
                : 'Terjadi kesalahan saat memproses data.',
        );
    }

    return payload as ApiEnvelope<T>;
}

function toLookupLabel(item: MasterItem): string {
    const nomor = String(item.nomor_pendaftaran ?? '').trim();
    const namaLengkap = String(item.nama_lengkap ?? '').trim();

    if (nomor && namaLengkap) {
        return `${nomor} - ${namaLengkap}`;
    }

    const kode = String(item.kode ?? '').trim();
    const nama = String(item.nama ?? item.indikator ?? '').trim();

    if (kode && nama) {
        return `${kode} - ${nama}`;
    }

    return nama || `ID ${item.id}`;
}

function emptyDetailRow(urutan: number): DetailFormRow {
    return {
        eraport_indikator_id: '',
        eraport_skala_capaian_id: '',
        nilai: '',
        narasi: '',
        urutan,
    };
}

function toNullableInteger(value: string): number | null {
    const normalized = value.trim();
    if (normalized === '') return null;

    const parsed = Number.parseInt(normalized, 10);
    return Number.isFinite(parsed) ? parsed : null;
}

function toNullableDecimal(value: string): number | null {
    const normalized = value.trim().replace(',', '.');
    if (normalized === '') return null;

    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : null;
}

function statusTone(status: RaportItem['status']): string {
    if (status === 'published') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    if (status === 'validated') return 'border-sky-200 bg-sky-50 text-sky-700';
    if (status === 'submitted_wali_kelas') return 'border-indigo-200 bg-indigo-50 text-indigo-700';
    if (status === 'draft_wali_kelas') return 'border-orange-200 bg-orange-50 text-orange-700';
    return 'border-amber-200 bg-amber-50 text-amber-700';
}

function statusLabel(status: RaportItem['status']): string {
    if (status === 'published') return 'Published';
    if (status === 'validated') return 'Validated';
    if (status === 'submitted_wali_kelas') return 'Submitted Wali Kelas';
    if (status === 'draft_wali_kelas') return 'Draft Wali Kelas';
    return 'Draft';
}

function formatSyncPeriodLabel(item: RaportItem): string {
    const monthsCount = Number(item.sync_months_count ?? 0);
    if (!Number.isFinite(monthsCount) || monthsCount <= 0) {
        return 'Manual';
    }

    if (monthsCount === 1) {
        return 'Bulanan (1 bulan)';
    }

    if (monthsCount === 3) {
        return 'Triwulan (3 bulan)';
    }

    return `${monthsCount} bulan`;
}

function formatDateLocale(dateString: string | null | undefined): string {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '-';
        return date.toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric',
        });
    } catch {
        return '-';
    }
}

function currentMonthValue(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');

    return `${now.getFullYear()}-${month}`;
}

export default function EraportDataRaports({ currentTeam }: Props) {
    const [items, setItems] = useState<RaportItem[]>([]);
    const [pagination, setPagination] = useState<PaginationState>(defaultPagination);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [filters, setFilters] = useState<FilterState>(defaultFilters);
    const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [statusUpdatingId, setStatusUpdatingId] = useState<number | null>(null);
    const [statusTarget, setStatusTarget] = useState<{
        item: RaportItem;
        nextStatus: 'draft' | 'validated' | 'published';
    } | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deletingItem, setDeletingItem] = useState<RaportItem | null>(null);
    const [form, setForm] = useState<RaportForm>(defaultForm);
    const [pendaftarOptions, setPendaftarOptions] = useState<LookupOption[]>([]);
    const [tahunAjaranOptions, setTahunAjaranOptions] = useState<LookupOption[]>([]);
    const [kelasOptions, setKelasOptions] = useState<LookupOption[]>([]);
    const [indikatorOptions, setIndikatorOptions] = useState<LookupOption[]>([]);
    const [skalaRanges, setSkalaRanges] = useState<SkalaRange[]>([]);
    const [syncStartMonth, setSyncStartMonth] = useState<string>(currentMonthValue());
    const [syncMonthsCount, setSyncMonthsCount] = useState<string>('3');
    const [syncingFromDaily, setSyncingFromDaily] = useState(false);
    const [classroomKelasId, setClassroomKelasId] = useState<string>('');
    const [classroomTahunAjaranId, setClassroomTahunAjaranId] = useState<string>('');
    const [classroomStartMonth, setClassroomStartMonth] = useState<string>(currentMonthValue());
    const [classroomMonthsCount, setClassroomMonthsCount] = useState<string>('3');
    const [classroomProcessing, setClassroomProcessing] = useState(false);

    const isEditing = editingId !== null;

    const loadRaports = useCallback(async (page: number = 1): Promise<void> => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                per_page: String(pagination.perPage),
                page: String(page),
            });

            if (filters.tahun_ajaran_id) params.set('tahun_ajaran_id', filters.tahun_ajaran_id);
            if (filters.kelas_id) params.set('kelas_id', filters.kelas_id);
            if (filters.status) params.set('status', filters.status);
            if (filters.search) params.set('search', filters.search);

            const result = await requestApi<RaportItem[]>(
                `/api/v1/eraport/raports?${params.toString()}`,
            );
            setItems(result.data);
            setPagination((prev) => ({
                currentPage: Number(result.meta.current_page ?? page),
                lastPage: Number(result.meta.last_page ?? prev.lastPage),
                perPage: Number(result.meta.per_page ?? prev.perPage),
                total: Number(result.meta.total ?? prev.total),
            }));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data raport.');
        } finally {
            setLoading(false);
        }
    }, [filters.kelas_id, filters.search, filters.status, filters.tahun_ajaran_id, pagination.perPage]);

    const loadLookups = useCallback(async (): Promise<void> => {
        try {
            const [pendaftarRes, tahunAjaranRes, kelasRes, indikatorRes, skalaRes] = await Promise.all([
                requestApi<MasterItem[]>('/api/v1/master/pendaftars?per_page=300&page=1'),
                requestApi<MasterItem[]>('/api/v1/master/tahun-ajaran?per_page=100&page=1'),
                requestApi<MasterItem[]>('/api/v1/master/kelas?per_page=100&page=1'),
                requestApi<MasterItem[]>('/api/v1/eraport/indikators?per_page=500&page=1'),
                requestApi<MasterItem[]>('/api/v1/eraport/skala-capaians?per_page=100&page=1'),
            ]);

            setPendaftarOptions(
                pendaftarRes.data.map((item) => ({ id: item.id, label: toLookupLabel(item) })),
            );
            setTahunAjaranOptions(
                tahunAjaranRes.data.map((item) => ({ id: item.id, label: toLookupLabel(item) })),
            );
            setKelasOptions(
                kelasRes.data.map((item) => ({ id: item.id, label: toLookupLabel(item) })),
            );
            setIndikatorOptions(
                indikatorRes.data.map((item) => ({ id: item.id, label: toLookupLabel(item) })),
            );
            setSkalaRanges(
                skalaRes.data
                    .map((item) => ({
                        id: item.id,
                        nilai: item.nilai === null || item.nilai === undefined ? null : Number(item.nilai),
                        urutan: item.urutan ?? Number.MAX_SAFE_INTEGER,
                    }))
                    .sort((a, b) => a.urutan - b.urutan),
            );
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data referensi.');
        }
    }, []);

    useEffect(() => {
        void loadLookups();
    }, [loadLookups]);

    useEffect(() => {
        void loadRaports(1);
    }, [loadRaports]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            const normalized = searchInput.trim();
            setFilters((prev) => (prev.search === normalized ? prev : { ...prev, search: normalized }));
        }, 400);

        return () => window.clearTimeout(timeoutId);
    }, [searchInput]);

    function resetForm(): void {
        setForm(defaultForm);
        setEditingId(null);
    }

    function handleCreate(): void {
        resetForm();
        setSyncStartMonth(currentMonthValue());
        setSyncMonthsCount('3');
        setIsFormDialogOpen(true);
    }

    function mapRaportToForm(item: RaportItem): RaportForm {
        return {
            pendaftar_id: String(item.pendaftar_id),
            tahun_ajaran_id: String(item.tahun_ajaran_id),
            kelas_id: item.kelas_id ? String(item.kelas_id) : '',
            catatan_wali_kelas: item.catatan_wali_kelas ?? '',
            catatan_kepala_sekolah: item.catatan_kepala_sekolah ?? '',
            berat_badan: item.berat_badan !== null && item.berat_badan !== undefined ? String(item.berat_badan) : '',
            tinggi_badan: item.tinggi_badan !== null && item.tinggi_badan !== undefined ? String(item.tinggi_badan) : '',
            kehadiran_sakit: item.kehadiran_sakit !== null && item.kehadiran_sakit !== undefined ? String(item.kehadiran_sakit) : '',
            kehadiran_izin: item.kehadiran_izin !== null && item.kehadiran_izin !== undefined ? String(item.kehadiran_izin) : '',
            kehadiran_alpha: item.kehadiran_alpha !== null && item.kehadiran_alpha !== undefined ? String(item.kehadiran_alpha) : '',
            details: (item.details ?? []).map((detail, index) => ({
                eraport_indikator_id: String(detail.eraport_indikator_id),
                eraport_skala_capaian_id: detail.eraport_skala_capaian_id
                    ? String(detail.eraport_skala_capaian_id)
                    : '',
                nilai: detail.nilai !== null && detail.nilai !== undefined ? String(detail.nilai) : '',
                narasi: detail.narasi ?? '',
                urutan: detail.urutan ?? index + 1,
            })),
        };
    }

    async function handleEdit(item: RaportItem): Promise<void> {
        try {
            const result = await requestApi<RaportItem>(`/api/v1/eraport/raports/${item.id}`);
            setEditingId(result.data.id);
            setForm(mapRaportToForm(result.data));
            setSyncStartMonth(currentMonthValue());
            setSyncMonthsCount('3');
            setIsFormDialogOpen(true);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat detail raport.');
        }
    }

    function addDetailRow(): void {
        setForm((prev) => ({
            ...prev,
            details: [...prev.details, emptyDetailRow(prev.details.length + 1)],
        }));
    }

    function loadIndicators(): void {
        const rows = indikatorOptions
            .map((item, index) => ({
                eraport_indikator_id: String(item.id),
                eraport_skala_capaian_id: '',
                nilai: '',
                narasi: '',
                urutan: index + 1,
            }));

        setForm((prev) => ({
            ...prev,
            details: rows,
        }));
    }

    async function syncDetailsFromDailyAssessments(): Promise<void> {
        if (!editingId) {
            toast.error('Simpan raport terlebih dahulu sebelum sinkron nilai harian.');

            return;
        }

        if (!syncStartMonth) {
            toast.error('Pilih bulan awal sinkronisasi.');

            return;
        }

        setSyncingFromDaily(true);

        try {
            const monthsCount = Number.parseInt(syncMonthsCount, 10);
            const normalizedMonthsCount = Number.isFinite(monthsCount) && monthsCount >= 1 ? monthsCount : 3;
            const result = await requestApi<RaportItem>(`/api/v1/eraport/raports/${editingId}/sync-from-daily-assessments`, {
                method: 'POST',
                body: JSON.stringify({
                    start_month: syncStartMonth,
                    months_count: normalizedMonthsCount,
                    overwrite_narasi: false,
                }),
            });

            setForm(mapRaportToForm(result.data));
            const indicatorsSynced = Number(result.meta.indicators_synced ?? 0);
            const periodLabel = normalizedMonthsCount === 1 ? 'bulanan' : `${normalizedMonthsCount} bulan`;
            toast.success(`Sinkronisasi ${periodLabel} selesai. ${indicatorsSynced} indikator diperbarui dari nilai harian.`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal sinkron nilai harian ke raport.');
        } finally {
            setSyncingFromDaily(false);
        }
    }

    function resolveSkalaIdFromNilai(nilaiRaw: string): string {
        const nilai = toNullableInteger(nilaiRaw);
        if (nilai === null) {
            return '';
        }

        const matchedRange = skalaRanges.find((range) => {
            return range.nilai === nilai;
        });

        return matchedRange ? String(matchedRange.id) : '';
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSubmitting(true);

        try {
            const payload = {
                pendaftar_id: Number(form.pendaftar_id),
                tahun_ajaran_id: Number(form.tahun_ajaran_id),
                kelas_id: form.kelas_id ? Number(form.kelas_id) : null,
                catatan_wali_kelas: form.catatan_wali_kelas.trim() || null,
                catatan_kepala_sekolah: form.catatan_kepala_sekolah.trim() || null,
                berat_badan: toNullableDecimal(form.berat_badan),
                tinggi_badan: toNullableInteger(form.tinggi_badan),
                kehadiran_sakit: toNullableInteger(form.kehadiran_sakit),
                kehadiran_izin: toNullableInteger(form.kehadiran_izin),
                kehadiran_alpha: toNullableInteger(form.kehadiran_alpha),
                details: form.details
                    .filter((row) => row.eraport_indikator_id !== '')
                    .map((row, index) => ({
                        eraport_indikator_id: Number(row.eraport_indikator_id),
                        eraport_skala_capaian_id: row.eraport_skala_capaian_id
                            ? Number(row.eraport_skala_capaian_id)
                            : null,
                        nilai: toNullableInteger(row.nilai),
                        narasi: row.narasi.trim() || null,
                        urutan: index + 1,
                    })),
            };

            if (payload.details.length === 0) {
                throw new Error('Minimal satu detail indikator harus diisi.');
            }

            const endpoint = isEditing
                ? `/api/v1/eraport/raports/${editingId}`
                : '/api/v1/eraport/raports';
            const method = isEditing ? 'PUT' : 'POST';
            const result = await requestApi<RaportItem>(endpoint, {
                method,
                body: JSON.stringify(payload),
            });

            toast.success(result.message);
            setIsFormDialogOpen(false);
            resetForm();
            await loadRaports(pagination.currentPage);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan raport.');
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(): Promise<void> {
        if (!deletingItem) return;

        try {
            const result = await requestApi<null>(`/api/v1/eraport/raports/${deletingItem.id}`, {
                method: 'DELETE',
            });
            toast.success(result.message);
            setDeletingItem(null);
            setIsDeleteDialogOpen(false);
            await loadRaports(pagination.currentPage);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menghapus raport.');
        }
    }

    async function handleUpdateStatus(item: RaportItem, status: 'draft' | 'validated' | 'published'): Promise<void> {
        setStatusUpdatingId(item.id);
        try {
            const result = await requestApi<RaportItem>(`/api/v1/eraport/raports/${item.id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({
                    status,
                    catatan_kepala_sekolah: item.catatan_kepala_sekolah ?? null,
                }),
            });
            toast.success(result.message);
            await loadRaports(pagination.currentPage);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memperbarui status raport.');
        } finally {
            setStatusUpdatingId(null);
        }
    }

    async function handlePullClassroomRaports(): Promise<void> {
        if (!classroomKelasId || !classroomTahunAjaranId || !classroomStartMonth) {
            toast.error('Lengkapi kelas, tahun ajaran, dan bulan awal terlebih dahulu.');
            return;
        }

        setClassroomProcessing(true);
        try {
            const result = await requestApi<{ updated: number; created: number; students_total: number }>('/api/v1/eraport/raports/classroom/pull', {
                method: 'POST',
                body: JSON.stringify({
                    kelas_id: Number(classroomKelasId),
                    tahun_ajaran_id: Number(classroomTahunAjaranId),
                    start_month: classroomStartMonth,
                    months_count: Number(classroomMonthsCount),
                    overwrite_narasi: false,
                }),
            });

            toast.success(
                `${result.message} ${Number(result.data.created ?? 0)} dibuat, ${Number(result.data.updated ?? 0)} diperbarui.`,
            );
            await loadRaports(1);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal tarik draft raport per kelas.');
        } finally {
            setClassroomProcessing(false);
        }
    }

    async function handleSubmitClassroomRaports(): Promise<void> {
        if (!classroomKelasId || !classroomTahunAjaranId || !classroomStartMonth) {
            toast.error('Lengkapi kelas, tahun ajaran, dan bulan awal terlebih dahulu.');
            return;
        }

        setClassroomProcessing(true);
        try {
            const result = await requestApi<{ submitted: number }>('/api/v1/eraport/raports/classroom/submit', {
                method: 'POST',
                body: JSON.stringify({
                    kelas_id: Number(classroomKelasId),
                    tahun_ajaran_id: Number(classroomTahunAjaranId),
                    start_month: classroomStartMonth,
                    months_count: Number(classroomMonthsCount),
                }),
            });

            toast.success(`${result.message} ${Number(result.data.submitted ?? 0)} raport disubmit.`);
            await loadRaports(1);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal submit final raport per kelas.');
        } finally {
            setClassroomProcessing(false);
        }
    }

    function statusActionLabel(status: 'draft' | 'validated' | 'published'): string {
        if (status === 'draft') return 'kembalikan ke Draft';
        if (status === 'validated') return 'ubah ke Validated';
        return 'publish raport';
    }

    return (
        <>
            <Head title="E-Raport - Raport" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <section className="admin-card p-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900">Raport</h1>
                            <p className="mt-2 text-sm text-slate-600">
                                Kelola draft, detail indikator, validasi, dan publish e-raport TK/PAUD.
                            </p>
                        </div>
                        <Button className="h-10 rounded-lg bg-sky-600 text-white hover:bg-sky-700" onClick={handleCreate}>
                            <Plus className="mr-1 h-4 w-4" />
                            Tambah Raport
                        </Button>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-2 xl:grid-cols-12">
                        <div className="xl:col-span-5">
                            <div className="flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                                <Search className="h-4 w-4 text-slate-400" />
                                <Input
                                    value={searchInput}
                                    onChange={(event) => setSearchInput(event.target.value)}
                                    placeholder="Cari siswa, tahun ajaran, kelas, status..."
                                    className="h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
                                />
                            </div>
                        </div>

                        <div className="xl:col-span-3">
                            <Select
                                value={filters.tahun_ajaran_id || '__empty__'}
                                onValueChange={(value) =>
                                    setFilters((prev) => ({
                                        ...prev,
                                        tahun_ajaran_id: value === '__empty__' ? '' : value,
                                    }))
                                }
                            >
                                <SelectTrigger className="h-11 w-full text-base">
                                    <SelectValue placeholder="Filter Tahun Ajaran" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__empty__">Semua Tahun Ajaran</SelectItem>
                                    {tahunAjaranOptions.map((item) => (
                                        <SelectItem key={item.id} value={String(item.id)}>
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="xl:col-span-2">
                            <Select
                                value={filters.kelas_id || '__empty__'}
                                onValueChange={(value) =>
                                    setFilters((prev) => ({
                                        ...prev,
                                        kelas_id: value === '__empty__' ? '' : value,
                                    }))
                                }
                            >
                                <SelectTrigger className="h-11 w-full text-base">
                                    <SelectValue placeholder="Semua Kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__empty__">Semua Kelas</SelectItem>
                                    {kelasOptions.map((item) => (
                                        <SelectItem key={item.id} value={String(item.id)}>
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="xl:col-span-2">
                            <div className="flex gap-2">
                                <Select
                                    value={filters.status || '__empty__'}
                                    onValueChange={(value) =>
                                        setFilters((prev) => ({
                                            ...prev,
                                            status: value === '__empty__' ? '' : value,
                                        }))
                                    }
                                >
                                    <SelectTrigger className="h-11 w-full text-base">
                                        <SelectValue placeholder="Filter Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__empty__">Semua Status</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="validated">Validated</SelectItem>
                                        <SelectItem value="published">Published</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-11 shrink-0"
                                    onClick={() => {
                                        setSearchInput('');
                                        setFilters(defaultFilters);
                                    }}
                                >
                                    <RotateCcw className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-sm font-semibold text-slate-800">Workflow Per Kelas</p>
                        <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-5">
                            <Select value={classroomKelasId || '__empty__'} onValueChange={(value) => setClassroomKelasId(value === '__empty__' ? '' : value)}>
                                <SelectTrigger className="h-10 w-full">
                                    <SelectValue placeholder="Pilih kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__empty__">Pilih kelas</SelectItem>
                                    {kelasOptions.map((item) => (
                                        <SelectItem key={item.id} value={String(item.id)}>
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={classroomTahunAjaranId || '__empty__'} onValueChange={(value) => setClassroomTahunAjaranId(value === '__empty__' ? '' : value)}>
                                <SelectTrigger className="h-10 w-full">
                                    <SelectValue placeholder="Tahun ajaran" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__empty__">Tahun ajaran</SelectItem>
                                    {tahunAjaranOptions.map((item) => (
                                        <SelectItem key={item.id} value={String(item.id)}>
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Input type="month" value={classroomStartMonth} onChange={(event) => setClassroomStartMonth(event.target.value)} className="h-10 w-full" />
                            <Select value={classroomMonthsCount} onValueChange={setClassroomMonthsCount}>
                                <SelectTrigger className="h-10 w-full">
                                    <SelectValue placeholder="Periode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">Bulanan</SelectItem>
                                    <SelectItem value="3">Triwulan</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="grid grid-cols-2 gap-2">
                                <Button type="button" variant="outline" className="h-10" disabled={classroomProcessing} onClick={() => void handlePullClassroomRaports()}>
                                    Tarik
                                </Button>
                                <Button type="button" className="h-10 bg-sky-600 text-white hover:bg-sky-700" disabled={classroomProcessing} onClick={() => void handleSubmitClassroomRaports()}>
                                    Submit
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50">
                                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                                    <th className="px-3 py-3">Siswa</th>
                                    <th className="px-3 py-3">Periode</th>
                                    <th className="px-3 py-3">Status</th>
                                    <th className="px-3 py-3">Detail</th>
                                    <th className="px-3 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {loading ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={5}>
                                            Memuat data...
                                        </td>
                                    </tr>
                                ) : items.length === 0 ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={5}>
                                            Belum ada data raport yang sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-3 py-3">
                                                <p className="font-semibold text-slate-800">
                                                    {item.pendaftar?.nama_lengkap ?? '-'}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {item.pendaftar?.nomor_pendaftaran ?? '-'}
                                                </p>
                                            </td>
<td className="px-3 py-3 text-slate-700">
                                                <p>{item.tahun_ajaran?.nama ?? '-'}</p>
                                                <p className="text-xs text-slate-500">
                                                    {item.kelas?.nama ?? 'Tanpa kelas'}
                                                </p>
                                                {item.sync_period_start_date && item.sync_period_end_date && (
                                                    <p className="mt-1 text-xs text-sky-700">
                                                        {formatSyncPeriodLabel(item)}: {formatDateLocale(item.sync_period_start_date)} s/d {formatDateLocale(item.sync_period_end_date)}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-3 py-3">
                                                <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusTone(item.status)}`}>
                                                    {statusLabel(item.status)}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 text-slate-700">
                                                {(item.details_count ?? item.details?.length ?? 0)} indikator
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="flex flex-wrap justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        className="bg-amber-400 text-amber-900 hover:bg-amber-500"
                                                        onClick={() => void handleEdit(item)}
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={statusUpdatingId === item.id || item.status === 'draft'}
                                                        onClick={() => {
                                                            setStatusTarget({ item, nextStatus: 'draft' });
                                                            setIsStatusDialogOpen(true);
                                                        }}
                                                    >
                                                        <RotateCcw className="mr-1 h-3.5 w-3.5" />
                                                        Draft
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={statusUpdatingId === item.id || item.status === 'validated'}
                                                        onClick={() => {
                                                            setStatusTarget({ item, nextStatus: 'validated' });
                                                            setIsStatusDialogOpen(true);
                                                        }}
                                                    >
                                                        <FileCheck2 className="mr-1 h-3.5 w-3.5" />
                                                        Validasi
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={statusUpdatingId === item.id || item.status === 'published'}
                                                        onClick={() => {
                                                            setStatusTarget({ item, nextStatus: 'published' });
                                                            setIsStatusDialogOpen(true);
                                                        }}
                                                    >
                                                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                                        Publish
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            window.open(
                                                                currentTeam
                                                                    ? `/${currentTeam.slug}/eraport/raports/${item.id}/print`
                                                                    : `/eraport/raports/${item.id}/print`,
                                                                '_blank',
                                                                'noopener,noreferrer',
                                                            )
                                                        }
                                                    >
                                                        <Printer className="mr-1 h-3.5 w-3.5" />
                                                        Cetak
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => {
                                                            setDeletingItem(item);
                                                            setIsDeleteDialogOpen(true);
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
                        <p>
                            Menampilkan {items.length} data dari total {pagination.total} raport.
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={loading || pagination.currentPage <= 1}
                                onClick={() => void loadRaports(pagination.currentPage - 1)}
                            >
                                Sebelumnya
                            </Button>
                            <span className="text-xs text-slate-500">
                                Halaman {pagination.currentPage} / {pagination.lastPage}
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={loading || pagination.currentPage >= pagination.lastPage}
                                onClick={() => void loadRaports(pagination.currentPage + 1)}
                            >
                                Berikutnya
                            </Button>
                        </div>
                    </div>
                </section>
            </div>

            <Dialog
                open={isFormDialogOpen}
                onOpenChange={(open) => {
                    setIsFormDialogOpen(open);
                    if (!open) resetForm();
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-6xl">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Ubah Raport' : 'Tambah Raport'}</DialogTitle>
                        <DialogDescription>
                            Isi data utama, lalu lengkapi detail indikator, skala capaian, dan narasi.
                        </DialogDescription>
                    </DialogHeader>

                    <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Siswa</Label>
                                <Select
                                    value={form.pendaftar_id}
                                    onValueChange={(value) => setForm((prev) => ({ ...prev, pendaftar_id: value }))}
                                >
                                    <SelectTrigger className="h-11 w-full text-base">
                                        <SelectValue placeholder="Pilih siswa" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {pendaftarOptions.map((item) => (
                                            <SelectItem key={item.id} value={String(item.id)}>
                                                {item.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Tahun Ajaran</Label>
                                <Select
                                    value={form.tahun_ajaran_id}
                                    onValueChange={(value) => setForm((prev) => ({ ...prev, tahun_ajaran_id: value }))}
                                >
                                    <SelectTrigger className="h-11 w-full text-base">
                                        <SelectValue placeholder="Pilih tahun ajaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tahunAjaranOptions.map((item) => (
                                            <SelectItem key={item.id} value={String(item.id)}>
                                                {item.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Kelas</Label>
                                <Select
                                    value={form.kelas_id || '__empty__'}
                                    onValueChange={(value) =>
                                        setForm((prev) => ({ ...prev, kelas_id: value === '__empty__' ? '' : value }))
                                    }
                                >
                                    <SelectTrigger className="h-11 w-full text-base">
                                        <SelectValue placeholder="Pilih kelas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__empty__">Tanpa kelas</SelectItem>
                                        {kelasOptions.map((item) => (
                                            <SelectItem key={item.id} value={String(item.id)}>
                                                {item.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="catatan_wali_kelas">Catatan Wali Kelas</Label>
                                <textarea
                                    id="catatan_wali_kelas"
                                    rows={3}
                                    value={form.catatan_wali_kelas}
                                    onChange={(event) =>
                                        setForm((prev) => ({ ...prev, catatan_wali_kelas: event.target.value }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    placeholder="Catatan umum wali kelas"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="catatan_kepala_sekolah">Catatan Kepala Sekolah</Label>
                                <textarea
                                    id="catatan_kepala_sekolah"
                                    rows={3}
                                    value={form.catatan_kepala_sekolah}
                                    onChange={(event) =>
                                        setForm((prev) => ({ ...prev, catatan_kepala_sekolah: event.target.value }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    placeholder="Catatan validasi/publish"
                                />
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 p-4">
                            <h3 className="text-sm font-semibold text-slate-800">Pertumbuhan & Kehadiran</h3>
                            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-5">
                                <div className="space-y-2">
                                    <Label htmlFor="berat_badan">Berat (kg)</Label>
                                    <Input
                                        id="berat_badan"
                                        value={form.berat_badan}
                                        onChange={(event) =>
                                            setForm((prev) => ({ ...prev, berat_badan: event.target.value }))
                                        }
                                        placeholder="Contoh: 16.1"
                                        inputMode="decimal"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="tinggi_badan">Tinggi (cm)</Label>
                                    <Input
                                        id="tinggi_badan"
                                        value={form.tinggi_badan}
                                        onChange={(event) =>
                                            setForm((prev) => ({ ...prev, tinggi_badan: event.target.value }))
                                        }
                                        placeholder="Contoh: 103"
                                        inputMode="numeric"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="kehadiran_sakit">Sakit</Label>
                                    <Input
                                        id="kehadiran_sakit"
                                        value={form.kehadiran_sakit}
                                        onChange={(event) =>
                                            setForm((prev) => ({ ...prev, kehadiran_sakit: event.target.value }))
                                        }
                                        placeholder="0"
                                        inputMode="numeric"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="kehadiran_izin">Izin</Label>
                                    <Input
                                        id="kehadiran_izin"
                                        value={form.kehadiran_izin}
                                        onChange={(event) =>
                                            setForm((prev) => ({ ...prev, kehadiran_izin: event.target.value }))
                                        }
                                        placeholder="0"
                                        inputMode="numeric"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="kehadiran_alpha">Alpha</Label>
                                    <Input
                                        id="kehadiran_alpha"
                                        value={form.kehadiran_alpha}
                                        onChange={(event) =>
                                            setForm((prev) => ({ ...prev, kehadiran_alpha: event.target.value }))
                                        }
                                        placeholder="0"
                                        inputMode="numeric"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                                <h3 className="text-sm font-semibold text-slate-800">Detail Indikator Raport</h3>
                                <div className="flex gap-2">
                                    {isEditing && (
                                        <>
                                            <Input
                                                type="month"
                                                value={syncStartMonth}
                                                onChange={(event) => setSyncStartMonth(event.target.value)}
                                                className="h-9 w-44"
                                            />
                                            <Select value={syncMonthsCount} onValueChange={setSyncMonthsCount}>
                                                <SelectTrigger className="h-9 w-44">
                                                    <SelectValue placeholder="Pilih periode sinkron" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="1">Bulanan (1 bulan)</SelectItem>
                                                    <SelectItem value="3">Triwulan (3 bulan)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={syncingFromDaily || submitting}
                                                onClick={() => void syncDetailsFromDailyAssessments()}
                                            >
                                                {syncMonthsCount === '1' ? 'Tarik Nilai Bulanan' : 'Tarik Nilai Triwulan'}
                                            </Button>
                                        </>
                                    )}
                                    <Button type="button" variant="outline" size="sm" onClick={loadIndicators}>
                                        Muat Indikator
                                    </Button>
                                    <Button type="button" size="sm" onClick={addDetailRow}>
                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                        Tambah Baris
                                    </Button>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 text-sm">
                                    <thead className="bg-white">
                                        <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                                            <th className="px-3 py-3">Indikator</th>
                                            <th className="px-3 py-3">Nilai</th>
                                            <th className="px-3 py-3">Narasi</th>
                                            <th className="px-3 py-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {form.details.length === 0 ? (
                                            <tr>
                                                <td className="px-3 py-5 text-center text-slate-500" colSpan={4}>
                                                    Belum ada detail indikator.
                                                </td>
                                            </tr>
                                        ) : (
                                            form.details.map((row, index) => (
                                                <tr key={`${row.urutan}-${index}`}>
                                                    <td className="px-3 py-2 align-top">
                                                        <Select
                                                            value={row.eraport_indikator_id || '__empty__'}
                                                            onValueChange={(value) =>
                                                                setForm((prev) => ({
                                                                    ...prev,
                                                                    details: prev.details.map((item, idx) =>
                                                                        idx === index
                                                                            ? {
                                                                                ...item,
                                                                                eraport_indikator_id:
                                                                                    value === '__empty__' ? '' : value,
                                                                            }
                                                                            : item,
                                                                    ),
                                                                }))
                                                            }
                                                        >
                                                            <SelectTrigger className="h-11 w-full text-base">
                                                                <SelectValue placeholder="Pilih indikator" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="__empty__">Pilih indikator</SelectItem>
                                                                {indikatorOptions.map((item) => (
                                                                    <SelectItem key={item.id} value={String(item.id)}>
                                                                        {item.label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </td>
                                                    <td className="px-3 py-2 align-top">
                                                        <Input
                                                            value={row.nilai}
                                                            onChange={(event) => {
                                                                const nextNilai = event.target.value;
                                                                const autoSkala = resolveSkalaIdFromNilai(nextNilai);
                                                                setForm((prev) => ({
                                                                    ...prev,
                                                                    details: prev.details.map((item, idx) =>
                                                                        idx === index
                                                                            ? {
                                                                                ...item,
                                                                                nilai: nextNilai,
                                                                                eraport_skala_capaian_id: autoSkala,
                                                                            }
                                                                            : item,
                                                                    ),
                                                                }));
                                                            }}
                                                            placeholder="1-4"
                                                            inputMode="numeric"
                                                            className="h-11 text-base"
                                                        />
                                                    </td>
                                                    <td className="px-3 py-2 align-top">
                                                        <textarea
                                                            rows={2}
                                                            value={row.narasi}
                                                            onChange={(event) =>
                                                                setForm((prev) => ({
                                                                    ...prev,
                                                                    details: prev.details.map((item, idx) =>
                                                                        idx === index
                                                                            ? { ...item, narasi: event.target.value }
                                                                            : item,
                                                                    ),
                                                                }))
                                                            }
                                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                                            placeholder="Narasi capaian indikator"
                                                        />
                                                    </td>
                                                    <td className="px-3 py-2 text-right align-top">
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() =>
                                                                setForm((prev) => ({
                                                                    ...prev,
                                                                    details: prev.details
                                                                        .filter((_, idx) => idx !== index)
                                                                        .map((item, idx) => ({ ...item, urutan: idx + 1 })),
                                                                }))
                                                            }
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setIsFormDialogOpen(false);
                                    resetForm();
                                }}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                <Save className="mr-1 h-4 w-4" />
                                Simpan Raport
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isDeleteDialogOpen}
                onOpenChange={(open) => {
                    setIsDeleteDialogOpen(open);
                    if (!open) setDeletingItem(null);
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Raport</DialogTitle>
                        <DialogDescription>
                            Data raport ini akan dihapus permanen. Lanjutkan?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                            Batal
                        </Button>
                        <Button type="button" variant="destructive" onClick={() => void handleDelete()}>
                            <Trash2 className="mr-1 h-4 w-4" />
                            Ya, Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isStatusDialogOpen}
                onOpenChange={(open) => {
                    setIsStatusDialogOpen(open);
                    if (!open) setStatusTarget(null);
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Konfirmasi Perubahan Status</DialogTitle>
                        <DialogDescription>
                            {statusTarget
                                ? `Anda yakin ingin ${statusActionLabel(statusTarget.nextStatus)} untuk ${statusTarget.item.pendaftar?.nama_lengkap ?? 'siswa ini'}?`
                                : 'Pastikan perubahan status sudah sesuai.'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsStatusDialogOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            type="button"
                            disabled={!statusTarget || statusUpdatingId === statusTarget.item.id}
                            onClick={() => {
                                if (!statusTarget) return;
                                void handleUpdateStatus(statusTarget.item, statusTarget.nextStatus).finally(() => {
                                    setIsStatusDialogOpen(false);
                                    setStatusTarget(null);
                                });
                            }}
                        >
                            Ya, Lanjutkan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

EraportDataRaports.layout = (props: Props) => ({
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
            title: 'Raport',
            href: props.currentTeam ? `/${props.currentTeam.slug}/eraport/raports` : '/eraport/raports',
        },
    ],
});
