import { Head } from '@inertiajs/react';
import { Download, Pencil, Plus, Save, Search, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import * as XLSXStyle from 'xlsx-js-style';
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
import { dashboard } from '@/routes';
import {
    createTahunAjaran,
    deleteTahunAjaran,
    getTahunAjaran,
    importTahunAjaran,
    updateTahunAjaran,
} from '@/services/api-master-tahun-ajaran';
import type {
    ImportTahunAjaranRow,
    TahunAjaranItem,
} from '@/services/api-master-tahun-ajaran';

type Props = {
    currentTeam?: { slug: string } | null;
};

type FormState = {
    kode: string;
    nama: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    is_active: boolean;
    keterangan: string;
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

const initialForm: FormState = {
    kode: '',
    nama: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    is_active: false,
    keterangan: '',
};

function normalizeDateInput(value: string): string {
    return value.length >= 10 ? value.slice(0, 10) : value;
}

function formatPeriodeDate(value: string): string {
    const normalized = normalizeDateInput(value);
    const date = new Date(normalized);

    if (Number.isNaN(date.getTime())) {
        return normalized;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function toNumber(value: unknown, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function formatExcelDate(value: string): string {
    const normalized = normalizeDateInput(value);
    const [year = '', month = '', day = ''] = normalized.split('-');

    if (year.length !== 4 || month.length !== 2 || day.length !== 2) {
        return normalized;
    }

    return `${year.slice(-2)}/${month}/${day}`;
}

function normalizeImportDate(value: unknown): string {
    const raw = String(value ?? '').trim();

    if (raw === '') {
        return '';
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        return raw;
    }

    const slashPattern = /^(\d{2,4})\/(\d{1,2})\/(\d{1,2})$/;
    const match = raw.match(slashPattern);

    if (match) {
        const yearPart = match[1];
        const month = match[2].padStart(2, '0');
        const day = match[3].padStart(2, '0');
        const year =
            yearPart.length === 2 ? `20${yearPart}` : yearPart.padStart(4, '0');

        return `${year}-${month}-${day}`;
    }

    const date = new Date(raw);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const year = String(date.getFullYear()).padStart(4, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function normalizeImportStatus(value: unknown): 'Aktif' | 'Tidak Aktif' | null {
    const raw = String(value ?? '')
        .trim()
        .toLowerCase();

    if (raw === 'aktif') {
        return 'Aktif';
    }

    if (raw === 'tidak aktif' || raw === 'nonaktif' || raw === 'non-aktif') {
        return 'Tidak Aktif';
    }

    return null;
}

export default function DataTahunAjaran() {
    const [items, setItems] = useState<TahunAjaranItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [deletingItem, setDeletingItem] = useState<TahunAjaranItem | null>(null);
    const [statusUpdatingId, setStatusUpdatingId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<FormState>(initialForm);
    const [pagination, setPagination] =
        useState<PaginationState>(defaultPagination);
    const [searchQuery, setSearchQuery] = useState('');

    const isEditing = useMemo(() => editingId !== null, [editingId]);
    const filteredItems = useMemo(() => {
        const keyword = searchQuery.trim().toLowerCase();

        if (keyword === '') {
            return items;
        }

        return items.filter((item) => {
            const haystack = [
                item.kode,
                item.nama,
                item.keterangan ?? '',
                normalizeDateInput(item.tanggal_mulai),
                normalizeDateInput(item.tanggal_selesai),
            ]
                .join(' ')
                .toLowerCase();

            return haystack.includes(keyword);
        });
    }, [items, searchQuery]);

    const loadData = useCallback(async (page: number = 1): Promise<void> => {
        setLoading(true);

        try {
            const result = await getTahunAjaran(pagination.perPage, page);
            setItems(result.data);
            setPagination((prev) => ({
                currentPage: toNumber(result.meta.current_page, page),
                lastPage: toNumber(result.meta.last_page, prev.lastPage),
                perPage: toNumber(result.meta.per_page, prev.perPage),
                total: toNumber(result.meta.total, prev.total),
            }));
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal mengambil data tahun ajaran.',
            );
        } finally {
            setLoading(false);
        }
    }, [pagination.perPage]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadData(1);
    }, [loadData]);

    function resetForm(): void {
        setForm(initialForm);
        setEditingId(null);
    }

    function startCreate(): void {
        resetForm();
        setIsFormDialogOpen(true);
    }

    function startEdit(item: TahunAjaranItem): void {
        setEditingId(item.id);
        setForm({
            kode: item.kode,
            nama: item.nama,
            tanggal_mulai: normalizeDateInput(item.tanggal_mulai),
            tanggal_selesai: normalizeDateInput(item.tanggal_selesai),
            is_active: item.is_active,
            keterangan: item.keterangan ?? '',
        });
        setIsFormDialogOpen(true);
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitting(true);

        try {
            const payload = {
                ...form,
                keterangan: form.keterangan.trim() === '' ? null : form.keterangan,
            };

            if (editingId) {
                const result = await updateTahunAjaran(editingId, payload);
                toast.success(result.message);
            } else {
                const result = await createTahunAjaran(payload);
                toast.success(result.message);
            }

            resetForm();
            setIsFormDialogOpen(false);
            await loadData(pagination.currentPage);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal menyimpan data tahun ajaran.',
            );
        } finally {
            setSubmitting(false);
        }
    }

    function openDeleteDialog(item: TahunAjaranItem): void {
        setDeletingItem(item);
        setIsDeleteDialogOpen(true);
    }

    async function handleDelete(): Promise<void> {
        if (!deletingItem) {
            return;
        }

        try {
            const result = await deleteTahunAjaran(deletingItem.id);
            toast.success(result.message);
            setIsDeleteDialogOpen(false);
            setDeletingItem(null);
            await loadData(pagination.currentPage);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal menghapus data tahun ajaran.',
            );
        }
    }

    async function handleToggleStatus(item: TahunAjaranItem): Promise<void> {
        setStatusUpdatingId(item.id);
        const nextStatus = !item.is_active;

        setItems((prev) =>
            prev.map((row) =>
                row.id === item.id ? { ...row, is_active: nextStatus } : row,
            ),
        );

        try {
            const result = await updateTahunAjaran(item.id, {
                kode: item.kode,
                nama: item.nama,
                tanggal_mulai: normalizeDateInput(item.tanggal_mulai),
                tanggal_selesai: normalizeDateInput(item.tanggal_selesai),
                is_active: nextStatus,
                keterangan: item.keterangan,
            });

            toast.success(result.message);
            setItems((prev) =>
                prev.map((row) =>
                    row.id === item.id ? { ...row, is_active: result.data.is_active } : row,
                ),
            );
        } catch (error) {
            setItems((prev) =>
                prev.map((row) =>
                    row.id === item.id ? { ...row, is_active: item.is_active } : row,
                ),
            );
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal memperbarui status tahun ajaran.',
            );
        } finally {
            setStatusUpdatingId(null);
        }
    }

    function handleDownload(): void {
        if (items.length === 0) {
            toast.error('Data kosong, tidak ada file yang bisa diunduh.');

            return;
        }

        const worksheetData = [
            ['ID', 'kode', 'nama', 'mulai', 'akhir', 'status', 'keterangan'],
            ...items.map((item) => [
                item.id,
                item.kode,
                item.nama,
                formatExcelDate(item.tanggal_mulai),
                formatExcelDate(item.tanggal_selesai),
                item.is_active ? 'Aktif' : 'Tidak Aktif',
                item.keterangan ?? '',
            ]),
        ];

        const worksheet = XLSXStyle.utils.aoa_to_sheet(worksheetData);
        worksheet['!cols'] = [
            { wch: 8 },
            { wch: 14 },
            { wch: 30 },
            { wch: 12 },
            { wch: 12 },
            { wch: 14 },
            { wch: 30 },
        ];

        const range = XLSXStyle.utils.decode_range(worksheet['!ref'] ?? 'A1:G1');
        const headerStyle = {
            font: { bold: true, color: { rgb: 'FFFFFF' } },
            fill: { patternType: 'solid', fgColor: { rgb: '16A34A' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
                top: { style: 'thin', color: { rgb: 'CBD5E1' } },
                right: { style: 'thin', color: { rgb: 'CBD5E1' } },
                bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
                left: { style: 'thin', color: { rgb: 'CBD5E1' } },
            },
        };
        const bodyStyle = {
            alignment: { vertical: 'center' },
            border: {
                top: { style: 'thin', color: { rgb: 'CBD5E1' } },
                right: { style: 'thin', color: { rgb: 'CBD5E1' } },
                bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
                left: { style: 'thin', color: { rgb: 'CBD5E1' } },
            },
        };

        for (let row = range.s.r; row <= range.e.r; row += 1) {
            for (let col = range.s.c; col <= range.e.c; col += 1) {
                const cellAddress = XLSXStyle.utils.encode_cell({ r: row, c: col });
                const cell = worksheet[cellAddress] as
                    | (XLSXStyle.CellObject & { s?: unknown })
                    | undefined;

                if (!cell) {
                    continue;
                }

                cell.s = row === 0 ? headerStyle : bodyStyle;
            }
        }

        const workbook = XLSXStyle.utils.book_new();
        XLSXStyle.utils.book_append_sheet(workbook, worksheet, 'Data');
        XLSXStyle.writeFile(workbook, `master-tahun-ajaran-page-${pagination.currentPage}.xlsx`);
        toast.success('File berhasil diunduh.');
    }

    function handleOpenImport(): void {
        setIsImportDialogOpen(true);
    }

    function handleImportSelected(
        event: React.ChangeEvent<HTMLInputElement>,
    ): void {
        const selectedFile = event.target.files?.[0];

        if (!selectedFile) {
            return;
        }

        setImportFile(selectedFile);
    }

    function handleDownloadTemplate(): void {
        const worksheetData = [
            ['ID', 'kode', 'nama', 'mulai', 'akhir', 'status'],
            [1, '2026/2027', 'Tahun Ajaran 2026/2027', '26/07/01', '27/06/30', 'Aktif'],
            [2, '2027/2028', 'Tahun Ajaran 2027/2028', '27/07/01', '28/06/30', 'Tidak Aktif'],
            [3, '2028/2029', 'Tahun Ajaran 2028/2029', '28/07/01', '29/06/30', 'Tidak Aktif'],
        ];

        const worksheet = XLSXStyle.utils.aoa_to_sheet(worksheetData);
        worksheet['!cols'] = [
            { wch: 8 },
            { wch: 14 },
            { wch: 30 },
            { wch: 12 },
            { wch: 12 },
            { wch: 14 },
        ];

        const range = XLSXStyle.utils.decode_range(worksheet['!ref'] ?? 'A1:F1');
        const headerStyle = {
            font: { bold: true, color: { rgb: 'FFFFFF' } },
            fill: { patternType: 'solid', fgColor: { rgb: '16A34A' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
                top: { style: 'thin', color: { rgb: 'CBD5E1' } },
                right: { style: 'thin', color: { rgb: 'CBD5E1' } },
                bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
                left: { style: 'thin', color: { rgb: 'CBD5E1' } },
            },
        };
        const bodyStyle = {
            alignment: { vertical: 'center' },
            border: {
                top: { style: 'thin', color: { rgb: 'CBD5E1' } },
                right: { style: 'thin', color: { rgb: 'CBD5E1' } },
                bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
                left: { style: 'thin', color: { rgb: 'CBD5E1' } },
            },
        };

        for (let row = range.s.r; row <= range.e.r; row += 1) {
            for (let col = range.s.c; col <= range.e.c; col += 1) {
                const cellAddress = XLSXStyle.utils.encode_cell({ r: row, c: col });
                const cell = worksheet[cellAddress] as
                    | (XLSXStyle.CellObject & { s?: unknown })
                    | undefined;

                if (!cell) {
                    continue;
                }

                cell.s = row === 0 ? headerStyle : bodyStyle;
            }
        }

        const workbook = XLSXStyle.utils.book_new();
        XLSXStyle.utils.book_append_sheet(workbook, worksheet, 'Template');
        XLSXStyle.writeFile(workbook, 'template-import-tahun-ajaran.xlsx');
        toast.success('Template import berhasil diunduh.');
    }

    async function handleImportSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        if (!importFile) {
            toast.error('Pilih file Excel/CSV terlebih dahulu.');

            return;
        }

        setIsImporting(true);

        try {
            const arrayBuffer = await importFile.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = firstSheetName
                ? workbook.Sheets[firstSheetName]
                : undefined;

            if (!worksheet) {
                toast.error('Sheet pada file tidak ditemukan.');

                return;
            }

            const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
                worksheet,
                {
                    defval: '',
                    raw: false,
                },
            );

            if (rows.length === 0) {
                toast.error('File import kosong.');

                return;
            }

            const mappedRows: ImportTahunAjaranRow[] = rows.map((row, index) => {
                const idRaw = row.ID ?? row.id ?? '';
                const parsedId = Number.parseInt(String(idRaw), 10);
                const id = Number.isFinite(parsedId) && parsedId > 0 ? parsedId : index + 1;

                const kode = String(row.kode ?? '').trim();
                const nama = String(row.nama ?? '').trim();
                const mulai = normalizeImportDate(row.mulai ?? row.tanggal_mulai);
                const akhir = normalizeImportDate(row.akhir ?? row.tanggal_selesai);
                const status = normalizeImportStatus(row.status);

                if (kode === '' || nama === '' || mulai === '' || akhir === '' || status === null) {
                    throw new Error(
                        `Baris ${index + 2} tidak valid. Pastikan kolom ID, kode, nama, mulai, akhir, status terisi benar.`,
                    );
                }

                return {
                    id,
                    kode,
                    nama,
                    mulai,
                    akhir,
                    status,
                };
            });

            const result = await importTahunAjaran(mappedRows);
            toast.success(
                `${result.message} ${result.data.created} baru, ${result.data.updated} diperbarui.`,
            );
            setIsImportDialogOpen(false);
            setImportFile(null);
            await loadData(1);
            setSearchQuery('');
            setPagination((prev) => ({ ...prev, currentPage: 1 }));
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Import data tahun ajaran gagal diproses.',
            );
        } finally {
            setIsImporting(false);
        }
    }

    return (
        <>
            <Head title="Master Data - Tahun Ajaran" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <section className="admin-card p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900">
                                Master Data Tahun Ajaran
                            </h1>
                            <p className="mt-2 text-sm text-slate-600">
                                Kelola periode tahun ajaran aktif untuk alur PPDB.
                            </p>
                        </div>
                        <div className="inline-flex items-center">
                            <Button
                                className="rounded-r-none border-r-0 bg-emerald-600 text-white hover:bg-emerald-700"
                                onClick={handleDownload}
                            >
                                <Download className="mr-1 h-4 w-4" />
                                Download
                            </Button>
                            <Button
                                className="rounded-none border-r-0 bg-orange-500 text-white hover:bg-orange-600"
                                onClick={handleOpenImport}
                            >
                                <Upload className="mr-1 h-4 w-4" />
                                Import
                            </Button>
                            <Button
                                className="rounded-l-none bg-sky-600 text-white hover:bg-sky-700"
                                onClick={startCreate}
                            >
                                <Plus className="mr-1 h-4 w-4" />
                                Tambah
                            </Button>
                        </div>
                    </div>
                </section>

                <section className="admin-card">
                    <div className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 md:flex-row md:items-center md:justify-between">
                        <h2 className="text-base font-semibold text-slate-900">
                            Daftar Tahun Ajaran
                        </h2>
                        <div className="relative w-full md:w-64">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                type="text"
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                                placeholder="Filter data..."
                                className="h-9 pl-9"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto p-5">
                        <table className="min-w-full text-sm">
                            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-3 py-2">No</th>
                                    <th className="px-3 py-2">Kode</th>
                                    <th className="px-3 py-2">Nama</th>
                                    <th className="px-3 py-2">Periode</th>
                                    <th className="px-3 py-2">Status</th>
                                    <th className="px-3 py-2 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading && (
                                    <tr>
                                        <td
                                            className="px-3 py-3 text-slate-500"
                                            colSpan={6}
                                        >
                                            Memuat data...
                                        </td>
                                    </tr>
                                )}
                                {!loading && filteredItems.length === 0 && (
                                    <tr>
                                        <td
                                            className="px-3 py-3 text-slate-500"
                                            colSpan={6}
                                        >
                                            Tidak ada data yang cocok.
                                        </td>
                                    </tr>
                                )}
                                {!loading &&
                                    filteredItems.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-t border-slate-200/70"
                                        >
                                            <td className="px-3 py-3 text-slate-600">
                                                {(pagination.currentPage - 1) *
                                                    pagination.perPage +
                                                    index +
                                                    1}
                                            </td>
                                            <td className="px-3 py-3 font-medium text-slate-700">
                                                {item.kode}
                                            </td>
                                            <td className="px-3 py-3 text-slate-700">
                                                {item.nama}
                                            </td>
                                            <td className="px-3 py-3 text-slate-600">
                                                {formatPeriodeDate(
                                                    item.tanggal_mulai,
                                                )}{' '}
                                                s.d.{' '}
                                                {formatPeriodeDate(
                                                    item.tanggal_selesai,
                                                )}
                                            </td>
                                            <td className="px-3 py-3">
                                                <button
                                                    type="button"
                                                    role="switch"
                                                    aria-checked={item.is_active}
                                                    disabled={statusUpdatingId === item.id}
                                                    onClick={() =>
                                                        void handleToggleStatus(item)
                                                    }
                                                    className="inline-flex items-center gap-3 rounded-full pr-1 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <span
                                                        className={`relative h-7 w-12 rounded-full border transition-all duration-300 ease-out ${
                                                            item.is_active
                                                                ? 'border-emerald-500 bg-emerald-500'
                                                                : 'border-slate-300 bg-slate-300'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-all duration-300 ease-out ${
                                                                item.is_active
                                                                    ? 'translate-x-5'
                                                                    : 'translate-x-0'
                                                            }`}
                                                        />
                                                    </span>
                                                    <span
                                                        className={`min-w-[76px] text-left text-xs font-semibold whitespace-nowrap ${
                                                            item.is_active
                                                                ? 'text-emerald-700'
                                                                : 'text-slate-600'
                                                        }`}
                                                    >
                                                        {item.is_active
                                                            ? 'Aktif'
                                                            : 'Tidak Aktif'}
                                                    </span>
                                                </button>
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        className="bg-amber-400 text-amber-900 hover:bg-amber-500"
                                                        onClick={() =>
                                                            startEdit(item)
                                                        }
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() =>
                                                            openDeleteDialog(
                                                                item,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col items-start justify-between gap-3 border-t border-slate-200/80 px-5 py-4 md:flex-row md:items-center">
                        <p className="text-sm text-slate-600">
                            Menampilkan{' '}
                            <span className="font-medium text-slate-800">
                                {filteredItems.length}
                            </span>{' '}
                            dari total{' '}
                            <span className="font-medium text-slate-800">
                                {pagination.total}
                            </span>{' '}
                            data.
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={pagination.currentPage <= 1 || loading}
                                onClick={() =>
                                    void loadData(pagination.currentPage - 1)
                                }
                            >
                                Sebelumnya
                            </Button>
                            <span className="text-sm text-slate-600">
                                Hal. {pagination.currentPage} / {pagination.lastPage}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={
                                    pagination.currentPage >= pagination.lastPage ||
                                    loading
                                }
                                onClick={() =>
                                    void loadData(pagination.currentPage + 1)
                                }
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

                    if (!open) {
                        resetForm();
                    }
                }}
            >
                <DialogContent className="sm:max-w-4xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl">
                            {isEditing
                                ? 'Ubah Tahun Ajaran'
                                : 'Tambah Tahun Ajaran'}
                        </DialogTitle>
                        <DialogDescription className="text-sm">
                            Isi data tahun ajaran, lalu simpan perubahan.
                        </DialogDescription>
                    </DialogHeader>

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        <div className="space-y-2.5">
                            <Label htmlFor="kode">Kode</Label>
                            <Input
                                id="kode"
                                value={form.kode}
                                onChange={(event) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        kode: event.target.value,
                                    }))
                                }
                                placeholder="Contoh: 2026/2027"
                                className="h-11 rounded-lg"
                                required
                            />
                        </div>

                        <div className="space-y-2.5">
                            <Label htmlFor="nama">Nama</Label>
                            <Input
                                id="nama"
                                value={form.nama}
                                onChange={(event) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        nama: event.target.value,
                                    }))
                                }
                                placeholder="Contoh: Tahun Ajaran 2026/2027"
                                className="h-11 rounded-lg"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div className="space-y-2.5">
                                <Label htmlFor="tanggal_mulai">
                                    Tanggal Mulai
                                </Label>
                                <Input
                                    id="tanggal_mulai"
                                    type="date"
                                    value={form.tanggal_mulai}
                                    onChange={(event) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            tanggal_mulai: event.target.value,
                                        }))
                                    }
                                    className="h-11 rounded-lg"
                                    required
                                />
                            </div>
                            <div className="space-y-2.5">
                                <Label htmlFor="tanggal_selesai">
                                    Tanggal Selesai
                                </Label>
                                <Input
                                    id="tanggal_selesai"
                                    type="date"
                                    value={form.tanggal_selesai}
                                    onChange={(event) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            tanggal_selesai: event.target.value,
                                        }))
                                    }
                                    className="h-11 rounded-lg"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <Label htmlFor="keterangan">Keterangan</Label>
                            <Input
                                id="keterangan"
                                value={form.keterangan}
                                onChange={(event) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        keterangan: event.target.value,
                                    }))
                                }
                                placeholder="Keterangan (opsional)"
                                className="h-11 rounded-lg"
                            />
                        </div>

                        <DialogFooter className="gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-11 px-5"
                                onClick={() => {
                                    setIsFormDialogOpen(false);
                                    resetForm();
                                }}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="h-11 bg-sky-600 px-5 text-white hover:bg-sky-700"
                            >
                                <Save className="mr-1 h-4 w-4" />
                                {isEditing ? 'Simpan Perubahan' : 'Simpan Data'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isDeleteDialogOpen}
                onOpenChange={(open) => {
                    setIsDeleteDialogOpen(open);

                    if (!open) {
                        setDeletingItem(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Tahun Ajaran</DialogTitle>
                        <DialogDescription>
                            Data{' '}
                            <span className="font-medium text-slate-900">
                                {deletingItem?.nama}
                            </span>{' '}
                            akan dihapus permanen. Lanjutkan?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setIsDeleteDialogOpen(false);
                                setDeletingItem(null);
                            }}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => void handleDelete()}
                        >
                            <Trash2 className="mr-1 h-4 w-4" />
                            Ya, Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isImportDialogOpen}
                onOpenChange={(open) => {
                    setIsImportDialogOpen(open);

                    if (!open) {
                        setImportFile(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Import Data Tahun Ajaran</DialogTitle>
                        <DialogDescription>
                            Gunakan template agar format data sesuai dan import berjalan lancar.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                        <h4 className="text-sm font-semibold text-slate-900">
                            Petunjuk Pengisian File
                        </h4>
                        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
                            <li>Gunakan kolom: ID, kode, nama, mulai, akhir, status.</li>
                            <li>Isi ID berurutan (1, 2, 3, dst) dan akan diproses menjadi ID unik di backend.</li>
                            <li>Format tanggal untuk kolom mulai/akhir: `yy/mm/dd` (contoh: 26/07/01).</li>
                            <li>Isi status dengan teks: `Aktif` atau `Tidak Aktif`.</li>
                            <li>Simpan file dalam format `.xlsx`, `.xls`, atau `.csv`.</li>
                        </ul>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10"
                            onClick={handleDownloadTemplate}
                        >
                            <Download className="mr-2 h-4 w-4" />
                            Download Template
                        </Button>
                    </div>

                    <form className="space-y-4" onSubmit={(event) => void handleImportSubmit(event)}>
                        <div className="space-y-2">
                            <Label htmlFor="import-file">Upload File</Label>
                            <Input
                                id="import-file"
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleImportSelected}
                                className="h-11 cursor-pointer"
                            />
                            <p className="text-xs text-slate-500">
                                {importFile
                                    ? `File terpilih: ${importFile.name}`
                                    : 'Belum ada file dipilih.'}
                            </p>
                        </div>

                        <DialogFooter className="gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-11 px-5"
                                onClick={() => {
                                    setIsImportDialogOpen(false);
                                    setImportFile(null);
                                }}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={isImporting || importFile === null}
                                className="h-11 bg-orange-500 px-5 text-white hover:bg-orange-600"
                            >
                                <Upload className="mr-1 h-4 w-4" />
                                Upload Import
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

DataTahunAjaran.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Master Data',
            href: props.currentTeam
                ? `/${props.currentTeam.slug}/master/tahun-ajaran`
                : '/master/tahun-ajaran',
        },
        {
            title: 'Tahun Ajaran',
            href: props.currentTeam
                ? `/${props.currentTeam.slug}/master/tahun-ajaran`
                : '/master/tahun-ajaran',
        },
    ],
});
