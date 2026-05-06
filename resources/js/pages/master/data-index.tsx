import { Head, router } from '@inertiajs/react';
import { BookOpenText, ChevronDown, CircleDot, Download, Eye, GraduationCap, ListChecks, Pencil, Plus, RotateCcw, Save, Search, Sparkles, TextCursorInput, Trash2, Upload } from 'lucide-react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';

type ExtraHeaderAction = {
    label: string;
    href?: string;
    actionKey?: string;
    className?: string;
};

export type MasterDataIndexProps = {
    title: string;
    description: string;
    endpoint: string;
    fields: FieldDef[];
    tableFields?: FieldDef[];
    hiddenFormFieldKeys?: string[];
    extraHeaderActions?: ExtraHeaderAction[];
    enableDetailView?: boolean;
    detailPagePathBuilder?: (id: number) => string;
    currentTeam?: { slug: string } | null;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

export type FieldType = 'text' | 'number' | 'date' | 'boolean' | 'textarea' | 'json' | 'file';

export type FieldDef = {
    key: string;
    label: string;
    type: FieldType;
    required?: boolean;
    placeholder?: string;
};

type LookupOption = {
    value: string;
    label: string;
};

type PaginationState = {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
};

type FormState = Record<string, FormValue>;
type MasterItem = Record<string, unknown> & { id?: number };
type FormValue = string | number | boolean | null | string[] | number[] | File;
type QuickAngketFormState = {
    kode: string;
    nama: string;
    versi: string;
    deskripsi: string;
    is_active: boolean;
};
type QuickAngketSectionState = {
    angket_form_id: string;
    kode: string;
    nama: string;
    urutan: string;
    keterangan: string;
    is_active: boolean;
    jumlah_pg: string;
    jumlah_isian: string;
    jumlah_essay: string;
    jumlah_checklist: string;
    opsi_pg_preset: string;
    pakai_followup_pg: boolean;
};

const defaultPagination: PaginationState = {
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
};

const defaultQuickAngketFormState: QuickAngketFormState = {
    kode: '',
    nama: '',
    versi: '',
    deskripsi: '',
    is_active: true,
};

const defaultQuickAngketSectionState: QuickAngketSectionState = {
    angket_form_id: '',
    kode: '',
    nama: '',
    urutan: '',
    keterangan: '',
    is_active: true,
    jumlah_pg: '',
    jumlah_isian: '',
    jumlah_essay: '',
    jumlah_checklist: '',
    opsi_pg_preset: 'AB',
    pakai_followup_pg: false,
};

const lookupEndpointByFieldKey: Record<string, string> = {
    tahun_ajaran_id: '/api/v1/master/tahun-ajaran',
    kelas_id: '/api/v1/master/kelas',
    gelombang_ppdb_id: '/api/v1/master/gelombang-ppdb',
    jenis_pendaftaran_id: '/api/v1/master/jenis-pendaftaran',
    jenis_pembayaran_id: '/api/v1/master/jenis-pembayaran',
    pendaftar_id: '/api/v1/master/pendaftars',
    angket_form_id: '/api/v1/master/angket/forms',
    angket_section_id: '/api/v1/master/angket/sections',
    eraport_aspek_id: '/api/v1/eraport/aspeks',
    eraport_indikator_id: '/api/v1/eraport/indikators',
    eraport_skala_capaian_id: '/api/v1/eraport/skala-capaians',
    permission_ids: '/api/v1/master/permissions',
    order_after_id: '/api/v1/master/permissions',
    role_ids: '/api/v1/master/roles',
    team_ids: '/api/v1/master/users/teams',
};

const multiSelectFieldKeys = ['permission_ids', 'role_ids', 'team_ids'] as const;

const selectOptionsByFieldKey: Record<string, LookupOption[]> = {
    jenis_kelamin: [
        { value: 'L', label: 'Laki-laki' },
        { value: 'P', label: 'Perempuan' },
    ],
    asal_sekolah_tipe: [
        { value: 'almultazam', label: 'Almultazam' },
        { value: 'lainnya', label: 'Lainnya' },
    ],
    status_seleksi: [
        { value: 'draft', label: 'Draft' },
        { value: 'submit', label: 'Submit' },
        { value: 'verifikasi', label: 'Verifikasi' },
        { value: 'lulus', label: 'Lulus' },
        { value: 'tidak_lulus', label: 'Tidak Lulus' },
    ],
    tipe_pertanyaan: [
        { value: 'radio', label: 'Pilihan Ganda' },
        { value: 'text', label: 'Isian Singkat' },
        { value: 'textarea', label: 'Essay / Uraian' },
        { value: 'checkbox', label: 'Checklist / Multi Jawaban' },
    ],
    followup_input_type: [
        { value: 'text', label: 'text' },
        { value: 'textarea', label: 'textarea' },
        { value: 'number', label: 'number' },
    ],
    status: [
        { value: 'draft', label: 'Draft' },
        { value: 'validated', label: 'Validated' },
        { value: 'published', label: 'Published' },
    ],
    kelompok: [
        { value: 'tk_a', label: 'TK A' },
        { value: 'tk_b', label: 'TK B' },
        { value: 'paud', label: 'PAUD' },
    ],
    render_mode: [
        { value: 'matriks', label: 'Matriks' },
        { value: 'naratif', label: 'Naratif' },
    ],
};

const pertanyaanTypeButtonStyle: Record<
    string,
    {
        label: string;
        icon: 'circle' | 'book' | 'list' | 'text' | 'sparkle';
        activeClassName: string;
        idleClassName: string;
    }
> = {
    radio: {
        label: 'Soal Pilihan Ganda',
        icon: 'circle',
        activeClassName: 'border-emerald-400 bg-emerald-50 text-emerald-700',
        idleClassName: 'border-emerald-300 text-emerald-700 hover:bg-emerald-50/60',
    },
    textarea: {
        label: 'Soal Esai atau Uraian',
        icon: 'book',
        activeClassName: 'border-sky-400 bg-sky-50 text-sky-700',
        idleClassName: 'border-sky-300 text-sky-700 hover:bg-sky-50/60',
    },
    checkbox: {
        label: 'Soal Checklist / Multi Jawaban',
        icon: 'list',
        activeClassName: 'border-violet-400 bg-violet-50 text-violet-700',
        idleClassName: 'border-violet-300 text-violet-700 hover:bg-violet-50/60',
    },
    text: {
        label: 'Soal Isian Singkat',
        icon: 'text',
        activeClassName: 'border-cyan-400 bg-cyan-50 text-cyan-700',
        idleClassName: 'border-cyan-300 text-cyan-700 hover:bg-cyan-50/60',
    },
};

const pilihanGandaPresetOptions: Array<{ value: string; label: string; items: string[] }> = [
    { value: 'AB', label: 'AB', items: ['A', 'B'] },
    { value: 'ABC', label: 'ABC', items: ['A', 'B', 'C'] },
    { value: 'ABCD', label: 'ABCD', items: ['A', 'B', 'C', 'D'] },
    { value: 'ABCDE', label: 'ABCDE', items: ['A', 'B', 'C', 'D', 'E'] },
];

const paymentStatusOptions = [
    { value: 'belum_bayar', label: 'Belum Bayar' },
    { value: 'sudah_bayar', label: 'Sudah Bayar' },
    { value: 'gagal', label: 'Gagal' },
] as const;

const selectionStatusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'submit', label: 'Submit' },
    { value: 'verifikasi', label: 'Verifikasi' },
    { value: 'lulus', label: 'Lulus' },
    { value: 'tidak_lulus', label: 'Tidak Lulus' },
] as const;

const genderFilterOptions = [
    { value: 'L', label: 'Laki-laki' },
    { value: 'P', label: 'Perempuan' },
] as const;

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
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');
    headers.set('X-XSRF-TOKEN', decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''));

    if (options.body instanceof FormData) {
        headers.delete('Content-Type');
    } else {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(url, {
        credentials: 'include',
        ...options,
        headers,
    });

    const payload = (await response.json()) as
        | ApiEnvelope<T>
        | { message?: string; errors?: Record<string, string[]> };

    if (!response.ok) {
        const message =
            payload && 'message' in payload && payload.message
                ? payload.message
                : 'Terjadi kesalahan saat memproses data.';

        throw new Error(message);
    }

    return payload as ApiEnvelope<T>;
}

function toNumber(value: unknown, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function normalizeDateInput(value: string): string {
    return value.length >= 10 ? value.slice(0, 10) : value;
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
        const year = yearPart.length === 2 ? `20${yearPart}` : yearPart.padStart(4, '0');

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

function formatExcelDate(value: string): string {
    const normalized = normalizeDateInput(value);
    const [year = '', month = '', day = ''] = normalized.split('-');

    if (year.length !== 4 || month.length !== 2 || day.length !== 2) {
        return normalized;
    }

    return `${year.slice(-2)}/${month}/${day}`;
}

function isPrimitive(value: unknown): boolean {
    return value === null || ['string', 'number', 'boolean'].includes(typeof value);
}

function stringifyForSearch(value: unknown): string {
    if (isPrimitive(value)) {
        return String(value ?? '');
    }

    if (Array.isArray(value)) {
        return value.map((entry) => stringifyForSearch(entry)).join(' ');
    }

    if (typeof value === 'object' && value !== null) {
        return Object.values(value as Record<string, unknown>)
            .map((entry) => stringifyForSearch(entry))
            .join(' ');
    }

    return '';
}

function normalizeBoolean(value: unknown): boolean {
    if (typeof value === 'boolean') {
        return value;
    }

    const raw = String(value ?? '')
        .trim()
        .toLowerCase();

    return ['1', 'true', 'aktif', 'ya', 'yes'].includes(raw);
}

function normalizePaymentStatus(value: unknown): 'belum_bayar' | 'sudah_bayar' | 'gagal' {
    const raw = String(value ?? '').trim().toLowerCase();

    if (raw === 'sudah_bayar') {
        return 'sudah_bayar';
    }

    if (raw === 'gagal') {
        return 'gagal';
    }

    return 'belum_bayar';
}

function getPaymentStatusLabel(value: unknown): string {
    const normalized = normalizePaymentStatus(value);
    const option = paymentStatusOptions.find((item) => item.value === normalized);

    return option?.label ?? 'Belum Bayar';
}

function getPaymentStatusBadgeClass(value: unknown): string {
    const normalized = normalizePaymentStatus(value);

    if (normalized === 'sudah_bayar') {
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    }

    if (normalized === 'gagal') {
        return 'border-rose-200 bg-rose-50 text-rose-700';
    }

    return 'border-amber-200 bg-amber-50 text-amber-700';
}

function normalizeSelectionStatus(
    value: unknown,
): 'draft' | 'submit' | 'verifikasi' | 'lulus' | 'tidak_lulus' {
    const raw = String(value ?? '').trim().toLowerCase();

    if (raw === 'submit') {
        return 'submit';
    }

    if (raw === 'verifikasi') {
        return 'verifikasi';
    }

    if (raw === 'lulus') {
        return 'lulus';
    }

    if (raw === 'tidak_lulus') {
        return 'tidak_lulus';
    }

    return 'draft';
}

function getSelectionStatusLabel(value: unknown): string {
    const normalized = normalizeSelectionStatus(value);
    const option = selectionStatusOptions.find((item) => item.value === normalized);

    return option?.label ?? 'Draft';
}

function getSelectionStatusBadgeClass(value: unknown): string {
    const normalized = normalizeSelectionStatus(value);

    if (normalized === 'lulus') {
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    }

    if (normalized === 'tidak_lulus') {
        return 'border-rose-200 bg-rose-50 text-rose-700';
    }

    if (normalized === 'verifikasi') {
        return 'border-sky-200 bg-sky-50 text-sky-700';
    }

    if (normalized === 'submit') {
        return 'border-violet-200 bg-violet-50 text-violet-700';
    }

    return 'border-slate-200 bg-slate-100 text-slate-700';
}

function buildLookupLabel(item: MasterItem): string {
    const nomorPendaftaran = String(item.nomor_pendaftaran ?? '').trim();
    const namaLengkap = String(item.nama_lengkap ?? '').trim();

    if (nomorPendaftaran && namaLengkap) {
        return `${nomorPendaftaran} - ${namaLengkap}`;
    }

    const kode = String(item.kode ?? '').trim();
    const nama = String(item.nama ?? item.name ?? '').trim();

    if (kode && nama) {
        return `${kode} - ${nama}`;
    }

    const preferredKeys = [
        'page_name',
        'nama',
        'name',
        'nama_lengkap',
        'nomor_pendaftaran',
        'indikator',
        'label_pertanyaan',
        'title',
        'kode',
        'slug',
    ];

    for (const key of preferredKeys) {
        const value = item[key];

        if (typeof value === 'string' && value.trim() !== '') {
            return value.trim();
        }
    }

    return `ID ${String(item.id ?? '-')}`;
}

function decodePermissionMaxActions(value: unknown): string[] {
    const max = Number(value ?? 0);
    if (!Number.isFinite(max) || max <= 0) {
        return [];
    }

    const actions: Array<{ bit: number; label: string }> = [
        { bit: 1, label: 'View' },
        { bit: 2, label: 'Add' },
        { bit: 4, label: 'Edit' },
        { bit: 8, label: 'Delete' },
        { bit: 16, label: 'Approve' },
    ];

    return actions
        .filter((action) => (max & action.bit) === action.bit)
        .map((action) => action.label);
}

function parseFieldValue(field: FieldDef, value: unknown, fromImport: boolean): unknown {
    if (field.type === 'file') {
        return value instanceof File ? value : null;
    }

    if (multiSelectFieldKeys.includes(field.key as (typeof multiSelectFieldKeys)[number])) {
        const rawArray = Array.isArray(value)
            ? value
            : typeof value === 'string'
              ? (() => {
                    const trimmed = value.trim();

                    if (trimmed === '') {
                        return [];
                    }

                    try {
                        const parsed = JSON.parse(trimmed);

                        return Array.isArray(parsed) ? parsed : [];
                    } catch {
                        return trimmed.split(',').map((item) => item.trim());
                    }
                })()
              : [];

        return rawArray
            .map((item) => Number(item))
            .filter((item) => Number.isFinite(item) && item > 0);
    }

    if (field.type === 'boolean') {
        return normalizeBoolean(value);
    }

    if (field.type === 'number') {
        const raw = String(value ?? '').trim();

        if (raw === '') {
            return null;
        }

        const parsed = Number(raw);

        return Number.isFinite(parsed) ? parsed : null;
    }

    if (field.type === 'date') {
        const normalized = fromImport
            ? normalizeImportDate(value)
            : normalizeDateInput(String(value ?? '').trim());

        return normalized === '' ? null : normalized;
    }

    if (field.type === 'json') {
        if (value === null || value === '') {
            return null;
        }

        if (typeof value === 'string') {
            const raw = value.trim();

            if (raw === '') {
                return null;
            }

            try {
                return JSON.parse(raw);
            } catch {
                return null;
            }
        }

        return value;
    }

    if (field.key === 'tipe_pertanyaan') {
        const selectedTypes = getQuestionTypeSelection(value);
        if (selectedTypes.length > 0) {
            return selectedTypes;
        }
    }

    const text = String(value ?? '').trim();

    return text === '' ? null : text;
}

function getPermissionSelection(value: FormValue): string[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value.map((entry) => String(entry)).filter((entry) => entry !== '');
}

function getMultiSelectValues(value: FormValue): string[] {
    return getPermissionSelection(value);
}

function renderObjectValue(value: Record<string, unknown>): string {
    const nomorPendaftaran = String(value.nomor_pendaftaran ?? '').trim();
    const namaLengkap = String(value.nama_lengkap ?? '').trim();

    if (nomorPendaftaran && namaLengkap) {
        return `${nomorPendaftaran} - ${namaLengkap}`;
    }

    const candidateKeys = [
        'nama',
        'name',
        'nama_lengkap',
        'nomor_pendaftaran',
        'indikator',
        'label_pertanyaan',
        'title',
        'kode',
        'slug',
    ];

    for (const key of candidateKeys) {
        const candidate = value[key];

        if (typeof candidate === 'string' && candidate.trim() !== '') {
            return candidate.trim();
        }
    }

    const stringified = JSON.stringify(value);

    return stringified.length > 48 ? `${stringified.slice(0, 48)}...` : stringified;
}

function parseStringArray(value: FormValue): string[] {
    if (Array.isArray(value)) {
        return value
            .map((item) => String(item).trim())
            .filter((item) => item !== '');
    }

    if (typeof value !== 'string') {
        return [];
    }

    const raw = value.trim();

    if (raw === '') {
        return [];
    }

    try {
        const parsed = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .map((item) => String(item).trim())
            .filter((item) => item !== '');
    } catch {
        return [];
    }
}

function parseStringArrayLoose(value: FormValue): string[] {
    if (Array.isArray(value)) {
        return value.map((item) => String(item));
    }

    if (typeof value !== 'string') {
        return [];
    }

    const raw = value.trim();

    if (raw === '') {
        return [];
    }

    try {
        const parsed = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.map((item) => String(item));
    } catch {
        return [];
    }
}

function buildFormData(payload: Record<string, unknown>): FormData {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
        if (value === null || value === undefined) {
            return;
        }

        if (value instanceof File) {
            formData.append(key, value);

            return;
        }

        if (Array.isArray(value) || (typeof value === 'object' && value !== null)) {
            formData.append(key, JSON.stringify(value));

            return;
        }

        if (typeof value === 'boolean') {
            formData.append(key, value ? '1' : '0');

            return;
        }

        formData.append(key, String(value));
    });

    return formData;
}

function getQuestionTypeSelection(value: unknown): string[] {
    if (Array.isArray(value)) {
        return value
            .map((item) => String(item).trim())
            .filter((item) => item !== '');
    }

    if (typeof value !== 'string') {
        return [];
    }

    const raw = value.trim();
    if (raw === '') {
        return [];
    }

    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            return parsed
                .map((item) => String(item).trim())
                .filter((item) => item !== '');
        }
    } catch {
        // fallback below
    }

    return raw
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item !== '');
}

function getQuestionTypeCountFieldKey(type: string): string {
    return `jumlah_soal_${type}`;
}

function getQuestionTypeLabel(type: string): string {
    const option = selectOptionsByFieldKey.tipe_pertanyaan.find((item) => item.value === type);
    return option?.label ?? type;
}

function getQuestionTypeShortLabel(type: string): string {
    const normalized = String(type ?? '').trim().toLowerCase();
    if (normalized === 'radio') return 'PG';
    if (normalized === 'textarea') return 'Essay';
    if (normalized === 'text') return 'Isian';
    if (normalized === 'checkbox') return 'Checklist';
    if (normalized === 'select') return 'Select';
    if (normalized === 'boolean') return 'Boolean';
    return getQuestionTypeLabel(type);
}

type BankMeta = {
    selectedTypes: string[];
    jumlahSoalPerTipe: Record<string, number>;
    totalSoal: number;
};

function parseBankMeta(helpText: unknown): BankMeta | null {
    const marker = '__BANK_META__';
    const raw = String(helpText ?? '').trim();
    if (!raw.includes(marker)) {
        return null;
    }

    const markerIndex = raw.indexOf(marker);
    const jsonPart = raw.slice(markerIndex + marker.length).trim();
    if (jsonPart === '') {
        return null;
    }

    try {
        const parsed = JSON.parse(jsonPart) as {
            selected_types?: unknown;
            jumlah_soal_per_tipe?: unknown;
            total_soal?: unknown;
        };

        const selectedTypes = Array.isArray(parsed.selected_types)
            ? parsed.selected_types.map((item) => String(item).trim()).filter((item) => item !== '')
            : [];
        const jumlahSoalPerTipe: Record<string, number> = {};

        if (typeof parsed.jumlah_soal_per_tipe === 'object' && parsed.jumlah_soal_per_tipe !== null) {
            Object.entries(parsed.jumlah_soal_per_tipe as Record<string, unknown>).forEach(([key, value]) => {
                const typeKey = String(key ?? '').trim();
                const num = Number(value);
                if (typeKey !== '' && Number.isFinite(num) && num >= 0) {
                    jumlahSoalPerTipe[typeKey] = num;
                }
            });
        }

        selectedTypes.forEach((typeKey) => {
            if (!(typeKey in jumlahSoalPerTipe)) {
                jumlahSoalPerTipe[typeKey] = 0;
            }
        });

        const totalSoalRaw = Number(parsed.total_soal);
        const totalSoal = Number.isFinite(totalSoalRaw) && totalSoalRaw > 0
            ? totalSoalRaw
            : Object.values(jumlahSoalPerTipe).reduce((sum, value) => sum + value, 0);

        return {
            selectedTypes,
            jumlahSoalPerTipe,
            totalSoal,
        };
    } catch {
        return null;
    }
}

function stripPilihanGandaPrefix(value: string): string {
    return value.replace(/^[A-Z]\s*[.)\-:]\s*/i, '').trim();
}

function resolvePilihanGandaPresetByLength(value: FormValue): string {
    const length = parseStringArrayLoose(value).length;

    if (length === 2) {
        return 'AB';
    }

    if (length === 3) {
        return 'ABC';
    }

    if (length === 4) {
        return 'ABCD';
    }

    if (length === 5) {
        return 'ABCDE';
    }

    return 'AB';
}

function initFormState(fields: FieldDef[]): FormState {
    return fields.reduce<FormState>((acc, field) => {
        if (multiSelectFieldKeys.includes(field.key as (typeof multiSelectFieldKeys)[number])) {
            acc[field.key] = [];

            return acc;
        }

        if (field.type === 'boolean') {
            acc[field.key] = false;

            return acc;
        }

        if (field.type === 'file') {
            acc[field.key] = null;

            return acc;
        }

        acc[field.key] = '';

        return acc;
    }, {});
}

function setSheetStyle(worksheet: XLSXStyle.WorkSheet): void {
    const range = XLSXStyle.utils.decode_range(worksheet['!ref'] ?? 'A1:A1');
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
}

export default function MasterDataIndex({
    title,
    description,
    endpoint,
    fields,
    tableFields: tableFieldsProp,
    hiddenFormFieldKeys = [],
    extraHeaderActions = [],
    enableDetailView = false,
    detailPagePathBuilder,
    currentTeam,
}: MasterDataIndexProps) {
    const isAngketPertanyaanForm = endpoint === '/api/v1/master/angket/pertanyaans';
    const isPendaftarData = endpoint === '/api/v1/master/pendaftars';

    const [items, setItems] = useState<MasterItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [editingItem, setEditingItem] = useState<MasterItem | null>(null);
    const [deletingItem, setDeletingItem] = useState<MasterItem | null>(null);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [form, setForm] = useState<FormState>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [pagination, setPagination] = useState<PaginationState>(defaultPagination);
    const [statusUpdatingId, setStatusUpdatingId] = useState<number | null>(null);
    const [paymentStatusUpdatingId, setPaymentStatusUpdatingId] = useState<number | null>(null);
    const [selectionStatusUpdatingId, setSelectionStatusUpdatingId] = useState<number | null>(null);
    const [studentRoleUpdatingId, setStudentRoleUpdatingId] = useState<number | null>(null);
    const [biayaKebijakanTarget, setBiayaKebijakanTarget] = useState<MasterItem | null>(null);
    const [isBiayaKebijakanDialogOpen, setIsBiayaKebijakanDialogOpen] = useState(false);
    const [biayaKebijakanSavingId, setBiayaKebijakanSavingId] = useState<number | null>(null);
    const [biayaKebijakanMode, setBiayaKebijakanMode] = useState<'normal' | 'kebijakan_cash' | 'kebijakan_midtrans_manual'>('normal');
    const [biayaKebijakanNominal, setBiayaKebijakanNominal] = useState('');
    const [biayaKebijakanCatatan, setBiayaKebijakanCatatan] = useState('');
    const [headerActionLoadingKey, setHeaderActionLoadingKey] = useState<string | null>(null);
    const [lookupOptions, setLookupOptions] = useState<Record<string, LookupOption[]>>({});
    const [lookupItems, setLookupItems] = useState<Record<string, MasterItem[]>>({});
    const [hasAngketFormMaster, setHasAngketFormMaster] = useState(!isAngketPertanyaanForm);
    const [isCheckingAngketFormMaster, setIsCheckingAngketFormMaster] = useState(isAngketPertanyaanForm);
    const [isQuickAngketFormDialogOpen, setIsQuickAngketFormDialogOpen] = useState(false);
    const [isQuickAngketSectionDialogOpen, setIsQuickAngketSectionDialogOpen] = useState(false);
    const [quickAngketForm, setQuickAngketForm] = useState<QuickAngketFormState>(defaultQuickAngketFormState);
    const [quickAngketSection, setQuickAngketSection] = useState<QuickAngketSectionState>(
        defaultQuickAngketSectionState,
    );
    const [isSubmittingQuickAngketForm, setIsSubmittingQuickAngketForm] = useState(false);
    const [isSubmittingQuickAngketSection, setIsSubmittingQuickAngketSection] = useState(false);
    const [angketFormFilter, setAngketFormFilter] = useState('all');
    const [jenisPendaftaranFilter, setJenisPendaftaranFilter] = useState('all');
    const [jenisKelaminFilter, setJenisKelaminFilter] = useState('all');
    const [statusPembayaranFilter, setStatusPembayaranFilter] = useState('all');
    const [questionAngketFormId, setQuestionAngketFormId] = useState('');
    const [sectionConfigType, setSectionConfigType] = useState<'radio' | 'text' | 'textarea' | 'checkbox'>('radio');

    const formFields = useMemo<FieldDef[]>(() => {
        if (hiddenFormFieldKeys.length === 0) {
            return fields;
        }

        return fields.filter((field) => !hiddenFormFieldKeys.includes(field.key));
    }, [fields, hiddenFormFieldKeys]);

    const visibleFormFields = useMemo<FieldDef[]>(() => {
        if (!isAngketPertanyaanForm) {
            return formFields;
        }

        const fieldByKey = new Map(formFields.map((field) => [field.key, field]));
        const setupOrder = ['angket_section_id', 'tipe_pertanyaan', 'jumlah_soal', 'has_followup', 'is_required'];

        return setupOrder
            .map((key) => fieldByKey.get(key))
            .filter((field): field is FieldDef => Boolean(field));
    }, [formFields, isAngketPertanyaanForm]);

    const tableFields = useMemo<FieldDef[]>(() => {
        if (tableFieldsProp && tableFieldsProp.length > 0) {
            return tableFieldsProp;
        }

        const visible = fields.filter((field) => !['keterangan', 'description', 'deskripsi', 'help_text'].includes(field.key));

        return visible.slice(0, 5);
    }, [fields, tableFieldsProp]);

    const filteredItems = useMemo(() => {
        const keyword = searchQuery.trim().toLowerCase();

        if (keyword === '') {
            return items;
        }

        return items.filter((item) =>
            Object.values(item)
                .map((value) => stringifyForSearch(value).toLowerCase())
                .join(' ')
                .includes(keyword),
        );
    }, [items, searchQuery]);

    const lookupFieldKeys = useMemo<string[]>(() => {
        return fields
            .filter((field) => lookupEndpointByFieldKey[field.key] !== undefined)
            .map((field) => field.key);
    }, [fields]);

    const filteredSectionOptionsForQuestion = useMemo<LookupOption[]>(() => {
        if (!isAngketPertanyaanForm) {
            return lookupOptions.angket_section_id ?? [];
        }

        const sections = lookupItems.angket_section_id ?? [];

        if (questionAngketFormId === '') {
            return sections.map((item) => ({
                value: String(item.id ?? ''),
                label: buildLookupLabel(item),
            }));
        }

        const filtered = sections.filter((item) => {
            const rawFormId = item.angket_form_id
                ?? (typeof item.form === 'object' && item.form !== null
                    ? (item.form as Record<string, unknown>).id
                    : null)
                ?? (typeof item.angket_form === 'object' && item.angket_form !== null
                    ? (item.angket_form as Record<string, unknown>).id
                    : null);

            return String(rawFormId ?? '') === questionAngketFormId;
        });

        return filtered.map((item) => ({
            value: String(item.id ?? ''),
            label: buildLookupLabel(item),
        }));
    }, [isAngketPertanyaanForm, lookupItems.angket_section_id, lookupOptions.angket_section_id, questionAngketFormId]);

    const canManageCurrentData = !isAngketPertanyaanForm || hasAngketFormMaster;
    const shouldShowAngketMasterReminder =
        isAngketPertanyaanForm && !isCheckingAngketFormMaster && !hasAngketFormMaster;

    const isEditing = editingItem !== null;

    const loadAngketFormOptions = useCallback(async (): Promise<LookupOption[]> => {
        const result = await requestApi<MasterItem[]>(
            '/api/v1/master/angket/forms?per_page=200&page=1',
        );

        return result.data.map((item) => ({
            value: String(item.id ?? ''),
            label: buildLookupLabel(item),
        }));
    }, []);

    const checkAngketFormMaster = useCallback(async (): Promise<void> => {
        if (!isAngketPertanyaanForm) {
            return;
        }

        setIsCheckingAngketFormMaster(true);

        try {
            const options = await loadAngketFormOptions();
            setLookupOptions((prev) => ({
                ...prev,
                angket_form_id: options,
            }));
            setHasAngketFormMaster(options.length > 0);
        } catch (error) {
            setHasAngketFormMaster(false);
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal memverifikasi data form angket.',
            );
        } finally {
            setIsCheckingAngketFormMaster(false);
        }
    }, [isAngketPertanyaanForm, loadAngketFormOptions]);

    const loadData = useCallback(
        async (page: number = 1): Promise<void> => {
            setLoading(true);

            try {
                const params = new URLSearchParams({
                    per_page: String(pagination.perPage),
                    page: String(page),
                });

                if (isAngketPertanyaanForm && angketFormFilter !== 'all') {
                    params.set('angket_form_id', angketFormFilter);
                }

                if (isPendaftarData) {
                    if (jenisPendaftaranFilter !== 'all') {
                        params.set('jenis_pendaftaran_id', jenisPendaftaranFilter);
                    }

                    if (jenisKelaminFilter !== 'all') {
                        params.set('jenis_kelamin', jenisKelaminFilter);
                    }

                    if (statusPembayaranFilter !== 'all') {
                        params.set('status_pembayaran', statusPembayaranFilter);
                    }
                }

                const result = await requestApi<MasterItem[]>(
                    `${endpoint}?${params.toString()}`,
                );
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
                        : `Gagal mengambil data ${title.toLowerCase()}.`,
                );
            } finally {
                setLoading(false);
            }
        },
        [
            angketFormFilter,
            endpoint,
            isAngketPertanyaanForm,
            isPendaftarData,
            jenisKelaminFilter,
            jenisPendaftaranFilter,
            pagination.perPage,
            statusPembayaranFilter,
            title,
        ],
    );

    useEffect(() => {
        if (!isAngketPertanyaanForm) {
            return;
        }

        void checkAngketFormMaster();
    }, [checkAngketFormMaster, isAngketPertanyaanForm]);

    useEffect(() => {
        if (!isPendaftarData) {
            return;
        }

        let cancelled = false;

        async function loadJenisPendaftaranFilter(): Promise<void> {
            try {
                const result = await requestApi<MasterItem[]>(
                    '/api/v1/master/jenis-pendaftaran?per_page=200&page=1',
                );

                if (cancelled) {
                    return;
                }

                const options: LookupOption[] = result.data.map((item) => ({
                    value: String(item.id ?? ''),
                    label: buildLookupLabel(item),
                }));

                setLookupOptions((prev) => ({
                    ...prev,
                    jenis_pendaftaran_id: options,
                }));
            } catch {
                if (!cancelled) {
                    toast.error('Gagal memuat filter jenis pendaftaran.');
                }
            }
        }

        void loadJenisPendaftaranFilter();

        return () => {
            cancelled = true;
        };
    }, [isPendaftarData]);

    useEffect(() => {
        if (isAngketPertanyaanForm && (isCheckingAngketFormMaster || !hasAngketFormMaster)) {
            setLoading(false);
            setItems([]);
            setPagination(defaultPagination);

            return;
        }

        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadData(1);
    }, [hasAngketFormMaster, isAngketPertanyaanForm, isCheckingAngketFormMaster, loadData]);

    useEffect(() => {
        if (!isFormDialogOpen || lookupFieldKeys.length === 0) {
            return;
        }

        let cancelled = false;

        async function loadLookupOptions(): Promise<void> {
            try {
                const fetched = await Promise.all(
                    lookupFieldKeys.map(async (fieldKey) => {
                        const lookupEndpoint = lookupEndpointByFieldKey[fieldKey];
                        const result = await requestApi<MasterItem[]>(
                            `${lookupEndpoint}?per_page=200&page=1`,
                        );

                        const options: LookupOption[] = result.data.map((item) => ({
                            value: String(item.id ?? ''),
                            label: buildLookupLabel(item),
                        }));

                        return {
                            fieldKey,
                            options,
                            items: result.data,
                        };
                    }),
                );

                if (!cancelled) {
                    const optionsByField = Object.fromEntries(
                        fetched.map((entry) => [entry.fieldKey, entry.options]),
                    );
                    const itemsByField = Object.fromEntries(
                        fetched.map((entry) => [entry.fieldKey, entry.items]),
                    );
                    setLookupOptions((prev) => ({
                        ...prev,
                        ...optionsByField,
                    }));
                    setLookupItems((prev) => ({
                        ...prev,
                        ...itemsByField,
                    }));
                }
            } catch {
                if (!cancelled) {
                    toast.error('Gagal memuat opsi dropdown relasi.');
                }
            }
        }

        void loadLookupOptions();

        return () => {
            cancelled = true;
        };
    }, [isFormDialogOpen, lookupFieldKeys]);

    useEffect(() => {
        if (!isAngketPertanyaanForm || !isFormDialogOpen) {
            return;
        }

        if (questionAngketFormId !== '') {
            return;
        }

        if (angketFormFilter !== 'all') {
            setQuestionAngketFormId(angketFormFilter);

            return;
        }

        const firstFormId = (lookupOptions.angket_form_id ?? [])[0]?.value ?? '';
        if (firstFormId !== '') {
            setQuestionAngketFormId(firstFormId);
        }
    }, [
        angketFormFilter,
        isAngketPertanyaanForm,
        isFormDialogOpen,
        lookupOptions.angket_form_id,
        questionAngketFormId,
    ]);

    useEffect(() => {
        if (!isAngketPertanyaanForm || !isFormDialogOpen) {
            return;
        }

        if (String(form.angket_section_id ?? '') === '') {
            return;
        }

        const existsInSelectedForm = filteredSectionOptionsForQuestion.some(
            (option) => option.value === String(form.angket_section_id ?? ''),
        );

        if (!existsInSelectedForm) {
            setForm((prev) => ({
                ...prev,
                angket_section_id: '',
            }));
        }
    }, [filteredSectionOptionsForQuestion, form.angket_section_id, isAngketPertanyaanForm, isFormDialogOpen]);

    useEffect(() => {
        if (!isAngketPertanyaanForm || !isFormDialogOpen || questionAngketFormId !== '') {
            return;
        }

        const selectedSectionId = String(form.angket_section_id ?? '');
        if (selectedSectionId === '') {
            return;
        }

        const selectedSection = (lookupItems.angket_section_id ?? []).find(
            (item) => String(item.id ?? '') === selectedSectionId,
        );

        if (!selectedSection) {
            return;
        }

        const detectedFormId = String(
            selectedSection.angket_form_id
                ?? (typeof selectedSection.form === 'object' && selectedSection.form !== null
                    ? (selectedSection.form as Record<string, unknown>).id
                    : '')
                ?? '',
        );

        if (detectedFormId !== '') {
            setQuestionAngketFormId(detectedFormId);
        }
    }, [
        form.angket_section_id,
        isAngketPertanyaanForm,
        isFormDialogOpen,
        lookupItems.angket_section_id,
        questionAngketFormId,
    ]);

    function resetForm(): void {
        setForm(initFormState(fields));
        setQuestionAngketFormId('');
        setEditingItem(null);
    }

    function startCreate(): void {
        if (!canManageCurrentData) {
            toast.info('Buat Form Angket terlebih dahulu sebelum menambah pertanyaan.');

            return;
        }

        resetForm();
        if (isAngketPertanyaanForm) {
            setForm((prev) => ({
                ...prev,
                jumlah_soal: '1',
                tipe_pertanyaan: [],
            }));
        }
        setIsFormDialogOpen(true);
    }

    async function handleExtraHeaderActionClick(action: ExtraHeaderAction): Promise<void> {
        const actionLabel = action.label.toLowerCase();
        const href = action.href ?? '';
        const isFormAngketAction =
            href.includes('/master/angket/forms') || actionLabel.includes('form angket');
        const isSectionAngketAction =
            href.includes('/master/angket/sections') || actionLabel.includes('section angket');
        const actionKey = action.actionKey ?? '';

        if (isAngketPertanyaanForm && isFormAngketAction) {
            setQuickAngketForm(defaultQuickAngketFormState);
            setIsQuickAngketFormDialogOpen(true);

            return;
        }

        if (isAngketPertanyaanForm && isSectionAngketAction) {
            if (!hasAngketFormMaster) {
                toast.info('Buat Form Angket terlebih dahulu sebelum menambah section.');

                return;
            }

            void (async () => {
                try {
                    const options = await loadAngketFormOptions();

                    setLookupOptions((prev) => ({
                        ...prev,
                        angket_form_id: options,
                    }));
                    setQuickAngketSection((prev) => ({
                        ...defaultQuickAngketSectionState,
                        angket_form_id: options[0]?.value ?? '',
                    }));
                    setSectionConfigType('radio');
                    setIsQuickAngketSectionDialogOpen(true);
                } catch {
                    toast.error('Gagal memuat daftar Form Angket.');
                }
            })();

            return;
        }

        if (actionKey === 'eraport-sync-default-all' || actionKey === 'eraport-reset-default-all') {
            const mode = actionKey === 'eraport-reset-default-all' ? 'reset-default' : 'upsert';
            const shouldContinue = mode !== 'reset-default' || window.confirm('Reset indikator default akan menimpa indikator bawaan sesuai kode default. Lanjutkan?');

            if (!shouldContinue) {
                return;
            }

            setHeaderActionLoadingKey(actionKey);

            try {
                const result = await requestApi<{
                    affected: number;
                    deleted: number;
                    kelompok: string[];
                    mode: string;
                }>('/api/v1/eraport/indikators/sync-default', {
                    method: 'POST',
                    body: JSON.stringify({
                        kelompok: 'all',
                        mode,
                    }),
                });
                toast.success(result.message);
                await loadData(pagination.currentPage);
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : 'Gagal sinkronisasi indikator default.',
                );
            } finally {
                setHeaderActionLoadingKey(null);
            }

            return;
        }

        if (href !== '') {
            router.visit(href);
        }
    }

    async function handleQuickAngketFormSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ): Promise<void> {
        event.preventDefault();

        const kode = quickAngketForm.kode.trim();
        const nama = quickAngketForm.nama.trim();

        if (kode === '' || nama === '') {
            toast.error('Kode dan nama Form Angket wajib diisi.');

            return;
        }

        setIsSubmittingQuickAngketForm(true);

        try {
            const payload: Record<string, unknown> = {
                kode,
                nama,
                is_active: quickAngketForm.is_active,
            };
            const versi = quickAngketForm.versi.trim();
            const deskripsi = quickAngketForm.deskripsi.trim();

            if (versi !== '' && Number.isFinite(Number(versi))) {
                payload.versi = Number(versi);
            }

            if (deskripsi !== '') {
                payload.deskripsi = deskripsi;
            }

            const result = await requestApi<MasterItem>('/api/v1/master/angket/forms', {
                method: 'POST',
                body: JSON.stringify(payload),
            });
            toast.success(result.message);
            setIsQuickAngketFormDialogOpen(false);
            setQuickAngketForm(defaultQuickAngketFormState);
            const formsResult = await loadAngketFormOptions();
            setLookupOptions((prev) => ({
                ...prev,
                angket_form_id: formsResult,
            }));
            setHasAngketFormMaster(formsResult.length > 0);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal menyimpan data form angket.',
            );
        } finally {
            setIsSubmittingQuickAngketForm(false);
        }
    }

    async function handleQuickAngketSectionSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ): Promise<void> {
        event.preventDefault();

        const angketFormId = quickAngketSection.angket_form_id.trim();
        const kode = quickAngketSection.kode.trim();
        const nama = quickAngketSection.nama.trim();
        const urutan = quickAngketSection.urutan.trim();

        if (angketFormId === '' || kode === '' || nama === '' || urutan === '') {
            toast.error('Form Angket, kode, nama, dan urutan section wajib diisi.');

            return;
        }

        if (!Number.isFinite(Number(urutan))) {
            toast.error('Urutan section harus berupa angka.');

            return;
        }

        setIsSubmittingQuickAngketSection(true);

        try {
            const payload: Record<string, unknown> = {
                angket_form_id: Number(angketFormId),
                kode,
                nama,
                urutan: Number(urutan),
                is_active: quickAngketSection.is_active,
            };
            const keterangan = quickAngketSection.keterangan.trim();
            const jumlahPg = Number(quickAngketSection.jumlah_pg || '0');
            const jumlahIsian = Number(quickAngketSection.jumlah_isian || '0');
            const jumlahEssay = Number(quickAngketSection.jumlah_essay || '0');
            const jumlahChecklist = Number(quickAngketSection.jumlah_checklist || '0');
            const hasKomposisiSetting =
                Number.isFinite(jumlahPg)
                && Number.isFinite(jumlahIsian)
                && Number.isFinite(jumlahEssay)
                && Number.isFinite(jumlahChecklist)
                && (jumlahPg > 0 || jumlahIsian > 0 || jumlahEssay > 0 || jumlahChecklist > 0);

            if (keterangan !== '' || hasKomposisiSetting) {
                const komposisiText = hasKomposisiSetting
                    ? [
                          `PG: ${jumlahPg}`,
                          `Isian: ${jumlahIsian}`,
                          `Essay/Uraian: ${jumlahEssay}`,
                          `Checklist: ${jumlahChecklist}`,
                          `Opsi PG: ${quickAngketSection.opsi_pg_preset}`,
                          `Followup PG: ${quickAngketSection.pakai_followup_pg ? 'Ya' : 'Tidak'}`,
                      ].join(', ')
                    : '';
                payload.keterangan =
                    keterangan !== '' && komposisiText !== ''
                        ? `${keterangan}\n\nKomposisi Pertanyaan: ${komposisiText}`
                        : keterangan !== ''
                          ? keterangan
                          : `Komposisi Pertanyaan: ${komposisiText}`;
            }

            const result = await requestApi<MasterItem>('/api/v1/master/angket/sections', {
                method: 'POST',
                body: JSON.stringify(payload),
            });
            toast.success(result.message);
            setIsQuickAngketSectionDialogOpen(false);
            setQuickAngketSection(defaultQuickAngketSectionState);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal menyimpan data section angket.',
            );
        } finally {
            setIsSubmittingQuickAngketSection(false);
        }
    }

    function startEdit(item: MasterItem): void {
        const initial = initFormState(fields);
        let detectedQuestionFormId = '';

        fields.forEach((field) => {
            const rawValue = item[field.key];
            const hasLookupField = lookupEndpointByFieldKey[field.key] !== undefined;
            const hasSelectOptionsField = selectOptionsByFieldKey[field.key] !== undefined;

            if (field.key === 'permission_ids') {
                const permissions = Array.isArray(item.permissions)
                    ? (item.permissions as Array<Record<string, unknown>>)
                    : [];
                initial[field.key] = permissions
                    .map((permission) => String(permission.id ?? ''))
                    .filter((id) => id !== '');

                return;
            }

            if (field.key === 'role_ids') {
                const roles = Array.isArray(item.roles)
                    ? (item.roles as Array<Record<string, unknown>>)
                    : [];
                initial[field.key] = roles
                    .map((role) => String(role.id ?? ''))
                    .filter((id) => id !== '');

                return;
            }

            if (field.key === 'team_ids') {
                const teams = Array.isArray(item.teams)
                    ? (item.teams as Array<Record<string, unknown>>)
                    : [];
                initial[field.key] = teams
                    .map((team) => String(team.id ?? ''))
                    .filter((id) => id !== '');

                return;
            }

            if (field.key === 'order_after_id') {
                const orderAfter = item.order_after_permission as Record<string, unknown> | undefined;

                if (orderAfter && typeof orderAfter === 'object' && 'id' in orderAfter) {
                    initial[field.key] = String(orderAfter.id ?? '');
                    return;
                }

                initial[field.key] = String(rawValue ?? '');
                return;
            }

            if (hasLookupField || hasSelectOptionsField) {
                if (
                    typeof rawValue === 'object'
                    && rawValue !== null
                    && 'id' in (rawValue as Record<string, unknown>)
                ) {
                    initial[field.key] = String(
                        (rawValue as Record<string, unknown>).id ?? '',
                    );

                    if (
                        isAngketPertanyaanForm
                        && field.key === 'angket_section_id'
                        && 'angket_form_id' in (rawValue as Record<string, unknown>)
                    ) {
                        detectedQuestionFormId = String(
                            (rawValue as Record<string, unknown>).angket_form_id ?? '',
                        );
                    }
                } else {
                    initial[field.key] = String(rawValue ?? '');
                }

                return;
            }

            if (field.type === 'boolean') {
                initial[field.key] = normalizeBoolean(rawValue);

                return;
            }

            if (field.type === 'date') {
                initial[field.key] = normalizeDateInput(String(rawValue ?? ''));

                return;
            }

            if (field.type === 'file') {
                initial[field.key] = null;

                return;
            }

            if (field.type === 'json') {
                if (endpoint === '/api/v1/master/angket/pertanyaans' && field.key === 'opsi_jawaban') {
                    const options = Array.isArray(rawValue)
                        ? rawValue.map((item) => String(item))
                        : [];
                    const isPilihanGanda = String(item.tipe_pertanyaan ?? '') === 'radio';
                    initial[field.key] = isPilihanGanda
                        ? options.map((option) => stripPilihanGandaPrefix(option))
                        : options;

                    return;
                }

                initial[field.key] =
                    rawValue === null || rawValue === undefined
                        ? ''
                        : JSON.stringify(rawValue, null, 2);

                return;
            }

            initial[field.key] = String(rawValue ?? '');
        });

        setForm(initial);
        if (isAngketPertanyaanForm) {
            setForm((prev) => {
                const bankMeta = parseBankMeta(item.help_text);
                const selected = (() => {
                    const fromState = getQuestionTypeSelection(prev.tipe_pertanyaan);
                    if (fromState.length > 0) {
                        return fromState;
                    }

                    if (bankMeta && bankMeta.selectedTypes.length > 0) {
                        return bankMeta.selectedTypes;
                    }

                    const fallback = getQuestionTypeSelection(item.tipe_pertanyaan);
                    return fallback.length > 0 ? fallback : [];
                })();

                const nextState: FormState = {
                    ...prev,
                    jumlah_soal: String(prev.jumlah_soal ?? '').trim() === '' ? '1' : prev.jumlah_soal,
                    tipe_pertanyaan: selected,
                };

                selected.forEach((typeKey) => {
                    const countKey = getQuestionTypeCountFieldKey(typeKey);
                    const metaCount = bankMeta?.jumlahSoalPerTipe?.[typeKey];
                    nextState[countKey] = Number.isFinite(Number(metaCount)) && Number(metaCount) > 0
                        ? String(metaCount)
                        : '1';
                });

                return nextState;
            });
        }
        if (isAngketPertanyaanForm) {
            const fallbackSectionFormId =
                typeof item.section === 'object'
                && item.section !== null
                && 'angket_form_id' in (item.section as Record<string, unknown>)
                    ? String((item.section as Record<string, unknown>).angket_form_id ?? '')
                    : '';
            setQuestionAngketFormId(detectedQuestionFormId || fallbackSectionFormId || '');
        }
        setEditingItem(item);
        setIsFormDialogOpen(true);
    }

    function getSelectOptions(fieldKey: string): LookupOption[] | null {
        if (multiSelectFieldKeys.includes(fieldKey as (typeof multiSelectFieldKeys)[number])) {
            return null;
        }

        const staticOptions = selectOptionsByFieldKey[fieldKey];

        if (staticOptions) {
            return staticOptions;
        }

        const dynamicOptions = lookupOptions[fieldKey];

        if (dynamicOptions) {
            return dynamicOptions;
        }

        return null;
    }

    function buildPayload(values: FormState): Record<string, unknown> {
        const payload: Record<string, unknown> = {};

        formFields.forEach((field) => {
            if (isAngketPertanyaanForm && field.key === 'tipe_pertanyaan') {
                payload[field.key] = getQuestionTypeSelection(values[field.key]);
                return;
            }

            if (isAngketPertanyaanForm && field.key === 'jumlah_soal') {
                const selectedTypes = getQuestionTypeSelection(values.tipe_pertanyaan);
                const perType: Record<string, number> = {};

                selectedTypes.forEach((typeKey) => {
                    const countKey = getQuestionTypeCountFieldKey(typeKey);
                    const raw = String(values[countKey] ?? '').trim();
                    const parsed = Number(raw);
                    perType[typeKey] = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
                });

                payload.jumlah_soal_per_tipe = perType;
                payload[field.key] = selectedTypes.length > 0 ? perType[selectedTypes[0]] ?? 1 : 1;
                return;
            }

            if (endpoint === '/api/v1/master/angket/pertanyaans' && field.key === 'opsi_jawaban') {
                const selectedTypes = getQuestionTypeSelection(values.tipe_pertanyaan);
                const options = parseStringArrayLoose(values.opsi_jawaban)
                    .map((option) => String(option).trim())
                    .filter((option) => option !== '');

                if (selectedTypes.includes('radio')) {
                    payload[field.key] = options.map(
                        (option, index) => `${String.fromCharCode(65 + index)}. ${stripPilihanGandaPrefix(option)}`,
                    );

                    return;
                }

                if (options.length > 0) {
                    payload[field.key] = options;
                }

                return;
            }

            const parsed = parseFieldValue(field, values[field.key], false);

            if (parsed === null) {
                if (field.required) {
                    payload[field.key] = '';
                }

                return;
            }

            payload[field.key] = parsed;
        });

        return payload;
    }

    function buildPayloadFromItem(item: MasterItem): Record<string, unknown> {
        const payload: Record<string, unknown> = {};

        fields.forEach((field) => {
            const parsed = parseFieldValue(field, item[field.key], false);

            if (parsed !== null) {
                payload[field.key] = parsed;
            }
        });

        return payload;
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSubmitting(true);

        try {
            const payload = buildPayload(form);
            const hasFile = Object.values(payload).some((value) => value instanceof File);

            if (editingItem?.id) {
                const result = hasFile
                    ? await requestApi<MasterItem>(`${endpoint}/${editingItem.id}`, {
                        method: 'POST',
                        body: (() => {
                            const formData = buildFormData(payload);
                            formData.append('_method', 'PUT');

                            return formData;
                        })(),
                    })
                    : await requestApi<MasterItem>(`${endpoint}/${editingItem.id}`, {
                        method: 'PUT',
                        body: JSON.stringify(payload),
                    });
                toast.success(result.message);
            } else {
                const result = hasFile
                    ? await requestApi<MasterItem>(endpoint, {
                        method: 'POST',
                        body: buildFormData(payload),
                    })
                    : await requestApi<MasterItem>(endpoint, {
                        method: 'POST',
                        body: JSON.stringify(payload),
                    });
                toast.success(result.message);
            }

            resetForm();
            setIsFormDialogOpen(false);
            await loadData(pagination.currentPage);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : `Gagal menyimpan data ${title.toLowerCase()}.`,
            );
        } finally {
            setSubmitting(false);
        }
    }

    function openDeleteDialog(item: MasterItem): void {
        setDeletingItem(item);
        setIsDeleteDialogOpen(true);
    }

    async function openDetailDialog(item: MasterItem): Promise<void> {
        if (!enableDetailView || typeof item.id !== 'number') {
            return;
        }

        if (detailPagePathBuilder) {
            router.visit(detailPagePathBuilder(item.id));
            return;
        }

        toast.error('Halaman detail belum dikonfigurasi.');
    }

    async function handleDelete(): Promise<void> {
        if (!deletingItem?.id) {
            return;
        }

        try {
            const result = await requestApi<null>(`${endpoint}/${deletingItem.id}`, {
                method: 'DELETE',
            });
            toast.success(result.message);
            setIsDeleteDialogOpen(false);
            setDeletingItem(null);
            await loadData(pagination.currentPage);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : `Gagal menghapus data ${title.toLowerCase()}.`,
            );
        }
    }

    async function handleToggleStatus(item: MasterItem): Promise<void> {
        if (typeof item.id !== 'number') {
            return;
        }

        const currentStatus = normalizeBoolean(item.is_active);
        const nextStatus = !currentStatus;
        setStatusUpdatingId(item.id);

        setItems((prev) =>
            prev.map((row) => (row.id === item.id ? { ...row, is_active: nextStatus } : row)),
        );

        try {
            const payload = buildPayloadFromItem(item);
            payload.is_active = nextStatus;

            const result = await requestApi<MasterItem>(`${endpoint}/${item.id}`, {
                method: 'PUT',
                body: JSON.stringify(payload),
            });
            toast.success(result.message);
        } catch (error) {
            setItems((prev) =>
                prev.map((row) => (row.id === item.id ? { ...row, is_active: currentStatus } : row)),
            );
            toast.error(
                error instanceof Error
                    ? error.message
                    : `Gagal memperbarui status ${title.toLowerCase()}.`,
            );
        } finally {
            setStatusUpdatingId(null);
        }
    }

    async function handleUpdatePaymentStatus(
        item: MasterItem,
        nextStatus: 'belum_bayar' | 'sudah_bayar' | 'gagal',
    ): Promise<void> {
        if (endpoint !== '/api/v1/master/pendaftars' || typeof item.id !== 'number') {
            return;
        }

        const currentStatus = normalizePaymentStatus(item.status_pembayaran);
        if (currentStatus === nextStatus) {
            return;
        }

        setPaymentStatusUpdatingId(item.id);
        setItems((prev) =>
            prev.map((row) => (row.id === item.id ? { ...row, status_pembayaran: nextStatus } : row)),
        );

        try {
            const result = await requestApi<MasterItem>(`${endpoint}/${item.id}/status-pembayaran`, {
                method: 'PATCH',
                body: JSON.stringify({ status_pembayaran: nextStatus }),
            });
            setItems((prev) =>
                prev.map((row) =>
                    row.id === item.id
                        ? { ...row, status_pembayaran: result.data.status_pembayaran ?? nextStatus }
                        : row,
                ),
            );
            toast.success(result.message);
        } catch (error) {
            setItems((prev) =>
                prev.map((row) => (row.id === item.id ? { ...row, status_pembayaran: currentStatus } : row)),
            );
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal memperbarui status pembayaran.',
            );
        } finally {
            setPaymentStatusUpdatingId(null);
        }
    }

    async function handleUpdateSelectionStatus(
        item: MasterItem,
        nextStatus: 'draft' | 'submit' | 'verifikasi' | 'lulus' | 'tidak_lulus',
    ): Promise<void> {
        if (endpoint !== '/api/v1/master/pendaftars' || typeof item.id !== 'number') {
            return;
        }

        const currentStatus = normalizeSelectionStatus(item.status_seleksi);
        if (currentStatus === nextStatus) {
            return;
        }

        setSelectionStatusUpdatingId(item.id);
        setItems((prev) =>
            prev.map((row) => (row.id === item.id ? { ...row, status_seleksi: nextStatus } : row)),
        );

        try {
            const result = await requestApi<MasterItem>(`${endpoint}/${item.id}/status-seleksi`, {
                method: 'PATCH',
                body: JSON.stringify({ status_seleksi: nextStatus }),
            });
            setItems((prev) =>
                prev.map((row) =>
                    row.id === item.id
                        ? { ...row, status_seleksi: result.data.status_seleksi ?? nextStatus }
                        : row,
                ),
            );
            toast.success(result.message);
        } catch (error) {
            setItems((prev) =>
                prev.map((row) => (row.id === item.id ? { ...row, status_seleksi: currentStatus } : row)),
            );
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal memperbarui status seleksi.',
            );
        } finally {
            setSelectionStatusUpdatingId(null);
        }
    }

    async function handleSetStudentRole(item: MasterItem, isStudent: boolean): Promise<void> {
        if (endpoint !== '/api/v1/master/pendaftars' || typeof item.id !== 'number') {
            return;
        }

        setStudentRoleUpdatingId(item.id);
        try {
            const result = await requestApi<MasterItem>(`${endpoint}/${item.id}/student-role`, {
                method: 'PATCH',
                body: JSON.stringify({ is_student: isStudent }),
            });

            const nextUserRole = (result.data.user as Record<string, unknown> | undefined)?.role;
            setItems((prev) =>
                prev.map((row) =>
                    row.id === item.id
                        ? {
                              ...row,
                              user: {
                                  ...(row.user as Record<string, unknown> | undefined),
                                  role: nextUserRole ?? (isStudent ? 'siswa' : 'pendaftar'),
                              },
                          }
                        : row,
                ),
            );
            toast.success(result.message);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal memperbarui role siswa.',
            );
        } finally {
            setStudentRoleUpdatingId(null);
        }
    }

    function openBiayaKebijakanDialog(item: MasterItem): void {
        const mode = String(item.payment_mode ?? 'normal');
        const allowedMode = mode === 'kebijakan_cash' || mode === 'kebijakan_midtrans_manual' ? mode : 'normal';

        setBiayaKebijakanTarget(item);
        setBiayaKebijakanMode(allowedMode);
        setBiayaKebijakanNominal(item.biaya_kebijakan_nominal !== null && item.biaya_kebijakan_nominal !== undefined ? String(item.biaya_kebijakan_nominal) : '');
        setBiayaKebijakanCatatan(item.biaya_kebijakan_catatan !== null && item.biaya_kebijakan_catatan !== undefined ? String(item.biaya_kebijakan_catatan) : '');
        setIsBiayaKebijakanDialogOpen(true);
    }

    async function handleSaveBiayaKebijakan(): Promise<void> {
        if (endpoint !== '/api/v1/master/pendaftars' || typeof biayaKebijakanTarget?.id !== 'number') {
            return;
        }

        const pendaftarId = biayaKebijakanTarget.id;
        const trimmedNominal = biayaKebijakanNominal.trim();
        const parsedNominal = trimmedNominal === '' ? null : Number(trimmedNominal);

        if (biayaKebijakanMode === 'kebijakan_midtrans_manual') {
            if (parsedNominal === null || !Number.isFinite(parsedNominal) || parsedNominal <= 0) {
                toast.error('Nominal kebijakan Midtrans manual wajib diisi dan harus lebih dari 0.');
                return;
            }
        }

        setBiayaKebijakanSavingId(pendaftarId);

        try {
            const result = await requestApi<MasterItem>(`${endpoint}/${pendaftarId}/kebijakan-biaya`, {
                method: 'PATCH',
                body: JSON.stringify({
                    payment_mode: biayaKebijakanMode,
                    manual_nominal: biayaKebijakanMode === 'kebijakan_midtrans_manual' ? parsedNominal : null,
                    catatan: biayaKebijakanCatatan.trim() === '' ? null : biayaKebijakanCatatan.trim(),
                }),
            });

            setItems((prev) =>
                prev.map((row) =>
                    row.id === pendaftarId
                        ? {
                              ...row,
                              payment_mode: result.data.payment_mode ?? biayaKebijakanMode,
                              biaya_kebijakan_nominal: result.data.biaya_kebijakan_nominal ?? (biayaKebijakanMode === 'kebijakan_midtrans_manual' ? parsedNominal : null),
                              biaya_kebijakan_catatan: result.data.biaya_kebijakan_catatan ?? (biayaKebijakanCatatan.trim() === '' ? null : biayaKebijakanCatatan.trim()),
                          }
                        : row,
                ),
            );

            toast.success(result.message);
            setIsBiayaKebijakanDialogOpen(false);
            setBiayaKebijakanTarget(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal menyimpan kebijakan biaya.',
            );
        } finally {
            setBiayaKebijakanSavingId(null);
        }
    }

    function handleDownload(): void {
        if (items.length === 0) {
            toast.error('Data kosong, tidak ada file yang bisa diunduh.');

            return;
        }

        const worksheetData = [
            ['ID', ...fields.map((field) => field.key)],
            ...items.map((item) => [
                item.id ?? '',
                ...fields.map((field) => {
                    const value = item[field.key];

                    if (field.type === 'boolean') {
                        return normalizeBoolean(value) ? 'Aktif' : 'Tidak Aktif';
                    }

                    if (field.type === 'date') {
                        return formatExcelDate(String(value ?? ''));
                    }

                    if (field.type === 'json') {
                        return value === null || value === undefined ? '' : JSON.stringify(value);
                    }

                    return String(value ?? '');
                }),
            ]),
        ];

        const worksheet = XLSXStyle.utils.aoa_to_sheet(worksheetData);
        worksheet['!cols'] = [
            { wch: 8 },
            ...fields.map(() => ({ wch: 20 })),
        ];
        setSheetStyle(worksheet);

        const workbook = XLSXStyle.utils.book_new();
        XLSXStyle.utils.book_append_sheet(workbook, worksheet, 'Data');
        XLSXStyle.writeFile(
            workbook,
            `master-${title.toLowerCase().replace(/\s+/g, '-')}-page-${pagination.currentPage}.xlsx`,
        );

        toast.success('File berhasil diunduh.');
    }

    function handleDownloadTemplate(): void {
        const header = ['ID', ...fields.map((field) => field.key)];
        const sampleRow = [
            1,
            ...fields.map((field) => {
                if (field.type === 'boolean') {
                    return 'Aktif';
                }

                if (field.type === 'number') {
                    return 1;
                }

                if (field.type === 'date') {
                    return '26/07/01';
                }

                if (field.type === 'json') {
                    return '[]';
                }

                return field.placeholder ?? `Contoh ${field.label}`;
            }),
        ];

        const worksheet = XLSXStyle.utils.aoa_to_sheet([header, sampleRow]);
        worksheet['!cols'] = [{ wch: 8 }, ...fields.map(() => ({ wch: 20 }))];
        setSheetStyle(worksheet);

        const workbook = XLSXStyle.utils.book_new();
        XLSXStyle.utils.book_append_sheet(workbook, worksheet, 'Template');
        XLSXStyle.writeFile(
            workbook,
            `template-import-${title.toLowerCase().replace(/\s+/g, '-')}.xlsx`,
        );

        toast.success('Template import berhasil diunduh.');
    }

    function handleImportSelected(event: React.ChangeEvent<HTMLInputElement>): void {
        const selectedFile = event.target.files?.[0];

        if (!selectedFile) {
            return;
        }

        setImportFile(selectedFile);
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
            const worksheet = firstSheetName ? workbook.Sheets[firstSheetName] : undefined;

            if (!worksheet) {
                throw new Error('Sheet pada file tidak ditemukan.');
            }

            const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
                defval: '',
                raw: false,
            });

            if (rows.length === 0) {
                throw new Error('File import kosong.');
            }

            let successCount = 0;
            let failedCount = 0;

            for (const row of rows) {
                try {
                    const payload: Record<string, unknown> = {};

                    fields.forEach((field) => {
                        const raw = row[field.key] ?? row[field.label] ?? '';
                        const parsed = parseFieldValue(field, raw, true);

                        if (parsed === null) {
                            if (field.required) {
                                payload[field.key] = '';
                            }

                            return;
                        }

                        payload[field.key] = parsed;
                    });

                    await requestApi<MasterItem>(endpoint, {
                        method: 'POST',
                        body: JSON.stringify(payload),
                    });
                    successCount += 1;
                } catch {
                    failedCount += 1;
                }
            }

            if (failedCount === 0) {
                toast.success(`Import berhasil. ${successCount} data berhasil ditambahkan.`);
            } else if (successCount > 0) {
                toast.warning(
                    `Import selesai dengan sebagian gagal. Berhasil: ${successCount}, gagal: ${failedCount}.`,
                );
            } else {
                throw new Error('Semua baris import gagal diproses.');
            }

            setIsImportDialogOpen(false);
            setImportFile(null);
            setSearchQuery('');
            await loadData(1);
            setPagination((prev) => ({ ...prev, currentPage: 1 }));
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : `Import ${title.toLowerCase()} gagal diproses.`,
            );
        } finally {
            setIsImporting(false);
        }
    }

    function renderCellValue(item: MasterItem, field: FieldDef) {
        const value = item[field.key];
        const staticSelectOptions = selectOptionsByFieldKey[field.key];
        const dynamicSelectOptions = lookupOptions[field.key];
        const bankMeta = isAngketPertanyaanForm ? parseBankMeta(item.help_text) : null;

        if (field.key === 'permission_ids') {
            const permissions = Array.isArray(item.permissions)
                ? (item.permissions as Array<Record<string, unknown>>)
                : [];

            if (permissions.length === 0) {
                return '-';
            }

            const labels = permissions
                .map((permission) => {
                    const name = permission.name;
                    const slug = permission.slug;

                    if (typeof name === 'string' && name.trim() !== '') {
                        return name.trim();
                    }

                    if (typeof slug === 'string' && slug.trim() !== '') {
                        return slug.trim();
                    }

                    return '';
                })
                .filter((label) => label !== '');

            const joined = labels.join(', ');

            return joined.length > 48 ? `${joined.slice(0, 48)}...` : joined;
        }

        if (field.key === 'team_ids') {
            const teams = Array.isArray(item.teams)
                ? (item.teams as Array<Record<string, unknown>>)
                : [];

            if (teams.length === 0) {
                return '-';
            }

            const labels = teams
                .map((team) => {
                    const name = team.name;
                    const slug = team.slug;

                    if (typeof name === 'string' && name.trim() !== '') {
                        return name.trim();
                    }

                    if (typeof slug === 'string' && slug.trim() !== '') {
                        return slug.trim();
                    }

                    return '';
                })
                .filter((label) => label !== '');

            const joined = labels.join(', ');

            return joined.length > 48 ? `${joined.slice(0, 48)}...` : joined;
        }

        if (field.key === 'role_ids') {
            const roles = Array.isArray(item.roles)
                ? (item.roles as Array<Record<string, unknown>>)
                : [];

            if (roles.length === 0) {
                return '-';
            }

            const labels = roles
                .map((role) => {
                    const name = role.name;
                    const slug = role.slug;

                    if (typeof name === 'string' && name.trim() !== '') {
                        return name.trim();
                    }

                    if (typeof slug === 'string' && slug.trim() !== '') {
                        return slug.trim();
                    }

                    return '';
                })
                .filter((label) => label !== '');

            const joined = labels.join(', ');

            return joined.length > 48 ? `${joined.slice(0, 48)}...` : joined;
        }

        if (field.key === 'order_after_id') {
            const orderAfter = item.order_after_permission as Record<string, unknown> | undefined;
            if (orderAfter && typeof orderAfter === 'object') {
                return renderObjectValue(orderAfter);
            }

            const selected = dynamicSelectOptions?.find(
                (option) => option.value === String(value ?? '').trim(),
            );

            return selected?.label ?? '-';
        }

        if (staticSelectOptions) {
            const selected = staticSelectOptions.find(
                (option) => option.value === String(value ?? '').trim(),
            );

            if (selected) {
                return selected.label;
            }
        }

        if (dynamicSelectOptions) {
            const selected = dynamicSelectOptions.find(
                (option) => option.value === String(value ?? '').trim(),
            );

            if (selected) {
                return selected.label;
            }
        }

        if (field.type === 'boolean') {
            return normalizeBoolean(value) ? 'Aktif' : 'Tidak Aktif';
        }

        if (field.key === 'status_pembayaran') {
            return getPaymentStatusLabel(value);
        }

        if (field.key === 'status_seleksi') {
            return getSelectionStatusLabel(value);
        }

        if (field.key === 'max') {
            const decodedActions = decodePermissionMaxActions(value);
            const maxValue = Number(value ?? 0);

            if (!Number.isFinite(maxValue)) {
                return '-';
            }

            if (decodedActions.length === 0) {
                return `${maxValue}`;
            }

            return `${maxValue} (${decodedActions.join(', ')})`;
        }

        if (['has_followup', 'is_required', 'followup_required'].includes(field.key)) {
            return normalizeBoolean(value) ? 'Ya' : 'Tidak';
        }

        if (isAngketPertanyaanForm && field.key === 'tipe_pertanyaan') {
            const selectedTypes = bankMeta?.selectedTypes ?? getQuestionTypeSelection(value);
            if (selectedTypes.length === 0) {
                return '-';
            }
            return selectedTypes.map((typeKey) => getQuestionTypeLabel(typeKey)).join(', ');
        }

        if (isAngketPertanyaanForm && field.key === 'komposisi_soal') {
            const perType = bankMeta?.jumlahSoalPerTipe ?? {};
            const generatedPerTypeRaw = item.generated_soal_per_tipe;
            const generatedPerType =
                typeof generatedPerTypeRaw === 'object' && generatedPerTypeRaw !== null
                    ? (generatedPerTypeRaw as Record<string, unknown>)
                    : {};
            const filledPerTypeRaw = item.filled_soal_per_tipe;
            const filledPerType =
                typeof filledPerTypeRaw === 'object' && filledPerTypeRaw !== null
                    ? (filledPerTypeRaw as Record<string, unknown>)
                    : {};
            const entries = Object.entries(perType);
            if (entries.length === 0) {
                return '-';
            }
            const builderBasePath = currentTeam
                ? `/${currentTeam.slug}/master/angket/pertanyaans/${String(item.id ?? '')}/builder`
                : `/master/angket/pertanyaans/${String(item.id ?? '')}/builder`;
            return (
                <div className="inline-flex flex-wrap overflow-hidden rounded-md border border-slate-200">
                    {entries.map(([typeKey, count], index) => {
                        const remaining = Number(count);
                        const generatedCount = Number(generatedPerType[typeKey] ?? 0);
                        const filledCount = Number(filledPerType[typeKey] ?? 0);
                        const pendingInput = Math.max(generatedCount - filledCount, 0);
                        const effectiveRemaining = Math.max(remaining, pendingInput);
                        const isCompleted = effectiveRemaining <= 0;
                        return (
                            <button
                                type="button"
                                key={`${typeKey}-${remaining}-${generatedCount}-${filledCount}`}
                                onClick={() => {
                                    if (!item.id || isCompleted) {
                                        return;
                                    }
                                    router.visit(`${builderBasePath}?type=${encodeURIComponent(typeKey)}`);
                                }}
                                className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold text-white ${
                                    index > 0 ? 'border-l border-white/20' : ''
                                } ${
                                    isCompleted
                                        ? 'bg-blue-600 hover:bg-blue-600'
                                        : 'bg-rose-600 hover:bg-rose-700'
                                }`}
                                aria-disabled={isCompleted}
                            >
                                {isCompleted
                                    ? filledCount > 0
                                        ? `${getQuestionTypeShortLabel(typeKey)} : ${filledCount}`
                                        : `${getQuestionTypeShortLabel(typeKey)} Lengkap`
                                    : `Kurang ${getQuestionTypeShortLabel(typeKey)}: ${effectiveRemaining}`}
                            </button>
                        );
                    })}
                </div>
            );
        }

        if (field.type === 'date') {
            const normalized = normalizeDateInput(String(value ?? ''));

            if (!normalized) {
                return '-';
            }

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

        if (field.type === 'json') {
            if (value === null || value === undefined) {
                return '-';
            }

            const raw = JSON.stringify(value);

            return raw.length > 48 ? `${raw.slice(0, 48)}...` : raw;
        }

        if (typeof value === 'object' && value !== null) {
            return renderObjectValue(value as Record<string, unknown>);
        }

        const text = String(value ?? '').trim();

        return text === '' ? '-' : text;
    }

    return (
        <>
            <Head title={`Master Data - ${title}`} />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <section className="admin-card p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900">
                                Master Data {title}
                            </h1>
                            <p className="mt-2 text-sm text-slate-600">{description}</p>
                        </div>
                        <div className="inline-flex items-center overflow-hidden rounded-lg shadow-sm ring-1 ring-slate-200/70 divide-x divide-white/20">
                            {extraHeaderActions.map((action, index) => (
                                <Button
                                    key={`${action.actionKey ?? action.href ?? action.label}-${index}`}
                                    type="button"
                                    className={action.className ?? 'h-10 rounded-none border-0 bg-slate-700 px-4 text-white hover:bg-slate-800'}
                                    onClick={() => void handleExtraHeaderActionClick(action)}
                                    disabled={headerActionLoadingKey !== null}
                                >
                                    {action.label}
                                </Button>
                            ))}
                            {canManageCurrentData && (
                                <>
                                    <Button
                                        className="h-10 rounded-none border-0 bg-emerald-600 px-4 text-white hover:bg-emerald-700"
                                        onClick={handleDownload}
                                    >
                                        <Download className="mr-1 h-4 w-4" />
                                        Download
                                    </Button>
                                    <Button
                                        className="h-10 rounded-none border-0 bg-orange-500 px-4 text-white hover:bg-orange-600"
                                        onClick={() => setIsImportDialogOpen(true)}
                                    >
                                        <Upload className="mr-1 h-4 w-4" />
                                        Import
                                    </Button>
                                    <Button
                                        className="h-10 rounded-none border-0 bg-sky-600 px-4 text-white hover:bg-sky-700"
                                        onClick={startCreate}
                                    >
                                        <Plus className="mr-1 h-4 w-4" />
                                        Tambah
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </section>

                <section className="admin-card">
                    {isAngketPertanyaanForm && isCheckingAngketFormMaster ? (
                        <div className="px-5 py-6 text-sm text-slate-600">
                            Memeriksa data master Form Angket...
                        </div>
                    ) : shouldShowAngketMasterReminder ? (
                        <div className="p-5">
                            <div className="rounded-lg border border-amber-200 bg-amber-50 p-5">
                                <h2 className="text-base font-semibold text-amber-900">
                                    Form Angket Belum Tersedia
                                </h2>
                                <p className="mt-2 text-sm text-amber-800">
                                    Pengelolaan pertanyaan angket hanya bisa dilakukan setelah minimal 1 data Form
                                    Angket dibuat (sebagai versi angket).
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 md:flex-row md:items-center md:justify-between">
                                <h2 className="text-base font-semibold text-slate-900">Daftar {title}</h2>
                                <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
                                    {isAngketPertanyaanForm && (
                                        <Select
                                            value={angketFormFilter}
                                            onValueChange={(value) => setAngketFormFilter(value)}
                                        >
                                            <SelectTrigger className="h-9 w-full md:w-64">
                                                <SelectValue placeholder="Pilih formulir angket" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Semua Formulir</SelectItem>
                                                {(lookupOptions.angket_form_id ?? []).map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                    {isPendaftarData && (
                                        <>
                                            <Select
                                                value={jenisPendaftaranFilter}
                                                onValueChange={(value) => setJenisPendaftaranFilter(value)}
                                            >
                                                <SelectTrigger className="h-9 w-full md:w-64">
                                                    <SelectValue placeholder="Jenis pendaftaran" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Semua Jenis Pendaftaran</SelectItem>
                                                    {(lookupOptions.jenis_pendaftaran_id ?? []).map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>

                                            <Select
                                                value={jenisKelaminFilter}
                                                onValueChange={(value) => setJenisKelaminFilter(value)}
                                            >
                                                <SelectTrigger className="h-9 w-full md:w-44">
                                                    <SelectValue placeholder="Jenis kelamin" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Semua Kelamin</SelectItem>
                                                    {genderFilterOptions.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>

                                            <Select
                                                value={statusPembayaranFilter}
                                                onValueChange={(value) => setStatusPembayaranFilter(value)}
                                            >
                                                <SelectTrigger className="h-9 w-full md:w-52">
                                                    <SelectValue placeholder="Status pembayaran" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Semua Pembayaran</SelectItem>
                                                    {paymentStatusOptions.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </>
                                    )}
                                    <div className="relative w-full md:w-64">
                                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(event) => setSearchQuery(event.target.value)}
                                            placeholder="Filter data..."
                                            className="h-9 pl-9"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="overflow-x-auto p-5">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-3 py-2">No</th>
                                            {tableFields.map((field) => (
                                                <th key={field.key} className="px-3 py-2">
                                                    {field.label}
                                                </th>
                                            ))}
                                            <th className="px-3 py-2 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading && (
                                            <tr>
                                                <td className="px-3 py-3 text-slate-500" colSpan={tableFields.length + 2}>
                                                    Memuat data...
                                                </td>
                                            </tr>
                                        )}
                                        {!loading && filteredItems.length === 0 && (
                                            <tr>
                                                <td className="px-3 py-3 text-slate-500" colSpan={tableFields.length + 2}>
                                                    Tidak ada data yang cocok.
                                                </td>
                                            </tr>
                                        )}
                                        {!loading &&
                                            filteredItems.map((item, index) => (
                                                <tr key={String(item.id ?? `${index}`)} className="border-t border-slate-200/70">
                                                    <td className="px-3 py-3 text-slate-600">
                                                        {(pagination.currentPage - 1) * pagination.perPage + index + 1}
                                                    </td>
                                                    {tableFields.map((field) => (
                                                        <td key={field.key} className="px-3 py-3 text-slate-700">
                                                            {field.key === 'is_active' ? (
                                                                <button
                                                                    type="button"
                                                                    role="switch"
                                                                    aria-checked={normalizeBoolean(item.is_active)}
                                                                    disabled={
                                                                        typeof item.id !== 'number' ||
                                                                        statusUpdatingId === item.id
                                                                    }
                                                                    onClick={() => void handleToggleStatus(item)}
                                                                    className="inline-flex items-center gap-3 rounded-full pr-1 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                                                >
                                                                    <span
                                                                        className={`relative h-7 w-12 rounded-full border transition-all duration-300 ease-out ${
                                                                            normalizeBoolean(item.is_active)
                                                                                ? 'border-emerald-500 bg-emerald-500'
                                                                                : 'border-slate-300 bg-slate-300'
                                                                        }`}
                                                                    >
                                                                        <span
                                                                            className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-all duration-300 ease-out ${
                                                                                normalizeBoolean(item.is_active)
                                                                                    ? 'translate-x-5'
                                                                                    : 'translate-x-0'
                                                                            }`}
                                                                        />
                                                                    </span>
                                                                    <span
                                                                        className={`min-w-[76px] text-left text-xs font-semibold whitespace-nowrap ${
                                                                            normalizeBoolean(item.is_active)
                                                                                ? 'text-emerald-700'
                                                                                : 'text-slate-600'
                                                                        }`}
                                                                    >
                                                                        {normalizeBoolean(item.is_active)
                                                                            ? 'Aktif'
                                                                            : 'Tidak Aktif'}
                                                                    </span>
                                                                </button>
                                                            ) : field.key === 'status_pembayaran' && endpoint === '/api/v1/master/pendaftars' ? (
                                                                <Select
                                                                    value={normalizePaymentStatus(item.status_pembayaran)}
                                                                    onValueChange={(value) =>
                                                                        void handleUpdatePaymentStatus(
                                                                            item,
                                                                            value as 'belum_bayar' | 'sudah_bayar' | 'gagal',
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        typeof item.id !== 'number' ||
                                                                        paymentStatusUpdatingId === item.id
                                                                    }
                                                                >
                                                                    <SelectTrigger
                                                                        className={`h-9 w-[150px] rounded-full border px-3 text-xs font-semibold ${getPaymentStatusBadgeClass(item.status_pembayaran)}`}
                                                                    >
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {paymentStatusOptions.map((option) => (
                                                                            <SelectItem key={option.value} value={option.value}>
                                                                                {option.label}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            ) : field.key === 'status_seleksi' && endpoint === '/api/v1/master/pendaftars' ? (
                                                                <Select
                                                                    value={normalizeSelectionStatus(item.status_seleksi)}
                                                                    onValueChange={(value) =>
                                                                        void handleUpdateSelectionStatus(
                                                                            item,
                                                                            value as 'draft' | 'submit' | 'verifikasi' | 'lulus' | 'tidak_lulus',
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        typeof item.id !== 'number' ||
                                                                        selectionStatusUpdatingId === item.id
                                                                    }
                                                                >
                                                                    <SelectTrigger
                                                                        className={`h-9 w-[150px] rounded-full border px-3 text-xs font-semibold ${getSelectionStatusBadgeClass(item.status_seleksi)}`}
                                                                    >
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {selectionStatusOptions.map((option) => (
                                                                            <SelectItem key={option.value} value={option.value}>
                                                                                {option.label}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            ) : (
                                                                renderCellValue(item, field)
                                                            )}
                                                        </td>
                                                    ))}
                                                    <td className="px-3 py-3">
                                                        <div className="flex justify-end gap-2.5">
                                                            {endpoint === '/api/v1/master/pendaftars' && (
                                                                <>
                                                                    {String(item.sdm_status ?? '').toLowerCase() === 'lainnya' && (
                                                                        <Button
                                                                            type="button"
                                                                            size="default"
                                                                            variant="default"
                                                                            title="Atur Kebijakan Biaya"
                                                                            className="h-10 rounded-md bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-700"
                                                                            disabled={
                                                                                typeof item.id !== 'number' ||
                                                                                biayaKebijakanSavingId === item.id
                                                                            }
                                                                            onClick={() => openBiayaKebijakanDialog(item)}
                                                                        >
                                                                            Atur Biaya
                                                                        </Button>
                                                                    )}
                                                                    {(() => {
                                                                        const isStudent = ((item.user as Record<string, unknown> | undefined)?.role === 'siswa');
                                                                        return (
                                                                            <Button
                                                                                type="button"
                                                                                size="default"
                                                                                variant="default"
                                                                                title={isStudent ? 'Kembalikan ke Pendaftar' : 'Jadikan Siswa'}
                                                                                className={`h-10 min-w-10 rounded-md px-3 ${
                                                                                    isStudent
                                                                                        ? 'bg-amber-500 text-white hover:bg-amber-600'
                                                                                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                                                }`}
                                                                                disabled={
                                                                                    typeof item.id !== 'number' ||
                                                                                    studentRoleUpdatingId === item.id
                                                                                }
                                                                                onClick={() => void handleSetStudentRole(item, !isStudent)}
                                                                            >
                                                                                {isStudent ? <RotateCcw className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
                                                                            </Button>
                                                                        );
                                                                    })()}
                                                                </>
                                                            )}
                                                            {enableDetailView && (
                                                                <Button
                                                                    variant="default"
                                                                    size="default"
                                                                    title="Lihat Detail"
                                                                    className="h-10 min-w-10 rounded-md bg-sky-600 px-3 text-white hover:bg-sky-700"
                                                                    onClick={() => void openDetailDialog(item)}
                                                                >
                                                                    <Eye className="h-5 w-5" />
                                                                </Button>
                                                            )}
                                                            <Button
                                                                size="default"
                                                                title="Edit Data"
                                                                className="h-10 min-w-10 rounded-md bg-amber-400 px-3 text-amber-900 hover:bg-amber-500"
                                                                onClick={() => startEdit(item)}
                                                            >
                                                                <Pencil className="h-5 w-5" />
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                size="default"
                                                                title="Hapus Data"
                                                                className="h-10 min-w-10 rounded-md px-3"
                                                                onClick={() => openDeleteDialog(item)}
                                                            >
                                                                <Trash2 className="h-5 w-5" />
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
                                    Menampilkan <span className="font-medium text-slate-800">{filteredItems.length}</span>{' '}
                                    dari total <span className="font-medium text-slate-800">{pagination.total}</span> data.
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={pagination.currentPage <= 1 || loading}
                                        onClick={() => void loadData(pagination.currentPage - 1)}
                                    >
                                        Sebelumnya
                                    </Button>
                                    <span className="text-sm text-slate-600">
                                        Hal. {pagination.currentPage} / {pagination.lastPage}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={pagination.currentPage >= pagination.lastPage || loading}
                                        onClick={() => void loadData(pagination.currentPage + 1)}
                                    >
                                        Berikutnya
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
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
                <DialogContent
                    className={`max-h-[90vh] overflow-y-auto ${
                        isAngketPertanyaanForm ? 'sm:max-w-5xl' : 'sm:max-w-4xl'
                    }`}
                >
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold tracking-tight">
                            {isEditing ? `Ubah ${title}` : `Tambah ${title}`}
                        </DialogTitle>
                        <DialogDescription className="text-sm text-slate-600">
                            Isi data {title.toLowerCase()}, lalu simpan perubahan.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        className={`space-y-6 ${isAngketPertanyaanForm ? 'px-1' : ''}`}
                        onSubmit={(event) => void handleSubmit(event)}
                    >
                        <div className={`grid grid-cols-1 gap-6 ${isAngketPertanyaanForm ? 'md:grid-cols-6' : 'md:grid-cols-2'}`}>
                            {isAngketPertanyaanForm && (
                                <div className="space-y-2.5 md:col-span-3">
                                    <Label className="text-sm font-semibold text-slate-800">Form Angket *</Label>
                                    <Select
                                        value={questionAngketFormId}
                                        onValueChange={(value) => {
                                            setQuestionAngketFormId(value);
                                            setForm((prev) => ({
                                                ...prev,
                                                angket_section_id: '',
                                            }));
                                        }}
                                    >
                                        <SelectTrigger className="h-12 w-full rounded-lg border-slate-300 bg-white data-[size=default]:h-12">
                                            <SelectValue placeholder="Pilih form angket" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(lookupOptions.angket_form_id ?? []).map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {visibleFormFields.map((field) => {
                                const selectOptions =
                                    isAngketPertanyaanForm && field.key === 'angket_section_id'
                                        ? filteredSectionOptionsForQuestion
                                        : getSelectOptions(field.key);
                                const selectedType = String(form.tipe_pertanyaan ?? '').trim();
                                const angketFieldSpan = isAngketPertanyaanForm
                                    ? (() => {
                                          if (field.key === 'angket_section_id') {
                                              return 'md:col-span-3';
                                          }

                                          if (field.key === 'tipe_pertanyaan') {
                                              return 'md:col-span-6';
                                          }

                                          if (field.key === 'jumlah_soal') {
                                              return 'md:col-span-6';
                                          }

                                          if (['has_followup', 'is_required'].includes(field.key)) {
                                              return 'md:col-span-3';
                                          }

                                          if (field.type === 'textarea' || field.type === 'json') {
                                              return 'md:col-span-6';
                                          }

                                          return 'md:col-span-3';
                                      })()
                                    : '';
                                const showChoiceOptionEditor =
                                    isAngketPertanyaanForm
                                    && field.key === 'opsi_jawaban'
                                    && ['radio', 'checkbox'].includes(selectedType);
                                const showPilihanGandaPreset = showChoiceOptionEditor && selectedType === 'radio';
                                const pilihanGandaPreset = resolvePilihanGandaPresetByLength(form.opsi_jawaban);
                                const choiceOptionValues = parseStringArray(form.opsi_jawaban);
                                const pilihanGandaValues = parseStringArrayLoose(form.opsi_jawaban).map((option) =>
                                    stripPilihanGandaPrefix(option),
                                );

                                return (
                                <div
                                    key={field.key}
                                    className={
                                        field.type === 'textarea' || field.type === 'json'
                                            ? `space-y-2.5 ${isAngketPertanyaanForm ? 'md:col-span-6' : 'md:col-span-2'}`
                                            : `space-y-2.5 ${angketFieldSpan}`
                                    }
                                >
                                    <Label htmlFor={field.key} className="text-sm font-semibold text-slate-700">
                                        {field.label}
                                        {field.required ? ' *' : ''}
                                    </Label>
                                    {multiSelectFieldKeys.includes(field.key as (typeof multiSelectFieldKeys)[number]) ? (
                                        field.key === 'team_ids' ? (
                                            <div className="space-y-2">
                                                <Select
                                                    value={getMultiSelectValues(form[field.key])[0] ?? ''}
                                                    onValueChange={(value) =>
                                                        setForm((prev) => ({
                                                            ...prev,
                                                            [field.key]: value === '__none__' ? [] : [value],
                                                        }))
                                                    }
                                                >
                                                    <SelectTrigger className="h-11 w-full rounded-lg bg-white">
                                                        <SelectValue placeholder="Pilih team" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="__none__">- Tidak dipilih -</SelectItem>
                                                        {(lookupOptions[field.key] ?? []).map((option) => (
                                                            <SelectItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <p className="text-xs text-slate-500">
                                                    Pilih 1 team untuk user ini.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            const options = lookupOptions[field.key] ?? [];
                                                            setForm((prev) => ({
                                                                ...prev,
                                                                [field.key]: options.map((option) => option.value),
                                                            }));
                                                        }}
                                                    >
                                                        Pilih Semua
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            setForm((prev) => ({
                                                                ...prev,
                                                                [field.key]: [],
                                                            }))
                                                        }
                                                    >
                                                        Kosongkan
                                                    </Button>
                                                </div>
                                                <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto rounded-md border border-slate-200 bg-white p-3 md:grid-cols-2">
                                                    {(lookupOptions[field.key] ?? []).map((option) => {
                                                        const selectedIds = getMultiSelectValues(form[field.key]);
                                                        const checked = selectedIds.includes(option.value);

                                                        return (
                                                            <label
                                                                key={option.value}
                                                                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm transition hover:bg-slate-50"
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={checked}
                                                                    onChange={(event) =>
                                                                        setForm((prev) => {
                                                                            const current = getMultiSelectValues(prev[field.key]);
                                                                            const next = event.target.checked
                                                                                ? [...new Set([...current, option.value])]
                                                                                : current.filter((id) => id !== option.value);

                                                                            return {
                                                                                ...prev,
                                                                                [field.key]: next,
                                                                            };
                                                                        })
                                                                    }
                                                                    className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                                                                />
                                                                <span>{option.label}</span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                                <p className="text-xs text-slate-500">
                                                    Pilih permission yang akan di-assign ke role ini.
                                                </p>
                                            </div>
                                        )
                                    ) : isAngketPertanyaanForm && field.key === 'tipe_pertanyaan' ? (
                                        <div className="space-y-2.5">
                                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                {selectOptionsByFieldKey.tipe_pertanyaan.map((option) => {
                                                    const selectedTypes = getQuestionTypeSelection(form.tipe_pertanyaan);
                                                    const checked = selectedTypes.includes(option.value);

                                                    return (
                                                        <label
                                                            key={option.value}
                                                            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                                                                checked
                                                                    ? 'border-emerald-400 bg-emerald-50/70 text-emerald-800'
                                                                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                                                            }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={checked}
                                                                onChange={(event) =>
                                                                    setForm((prev) => {
                                                                        const current = getQuestionTypeSelection(prev.tipe_pertanyaan);
                                                                        const next = event.target.checked
                                                                            ? [...new Set([...current, option.value])]
                                                                            : current.filter((item) => item !== option.value);

                                                                        const nextState: FormState = {
                                                                            ...prev,
                                                                            tipe_pertanyaan: next,
                                                                        };

                                                                        if (event.target.checked) {
                                                                            const countKey = getQuestionTypeCountFieldKey(option.value);
                                                                            if (String(nextState[countKey] ?? '').trim() === '') {
                                                                                nextState[countKey] = '1';
                                                                            }

                                                                            if (option.value === 'radio') {
                                                                                const currentOptions = parseStringArrayLoose(nextState.opsi_jawaban as FormValue);
                                                                                if (currentOptions.length < 2) {
                                                                                    nextState.opsi_jawaban = ['Pilihan A', 'Pilihan B'];
                                                                                }
                                                                            }
                                                                        } else {
                                                                            const countKey = getQuestionTypeCountFieldKey(option.value);
                                                                            delete nextState[countKey];

                                                                            if (option.value === 'radio' && !next.includes('radio')) {
                                                                                nextState.opsi_jawaban = [];
                                                                            }
                                                                        }

                                                                        return nextState;
                                                                    })
                                                                }
                                                                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                                            />
                                                            <span>{option.label}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                Pilih satu atau lebih tipe pertanyaan untuk dibuat sekaligus pada section ini.
                                            </p>
                                        </div>
                                    ) : isAngketPertanyaanForm && field.key === 'jumlah_soal' ? (
                                        <div className="space-y-2.5">
                                            {(() => {
                                                const selectedTypes = getQuestionTypeSelection(form.tipe_pertanyaan);
                                                if (selectedTypes.length === 0) {
                                                    return (
                                                        <p className="text-sm text-slate-600">
                                                            Pilih tipe pertanyaan terlebih dahulu untuk mengatur jumlah soal per tipe.
                                                        </p>
                                                    );
                                                }

                                                return (
                                                    <div className="space-y-3">
                                                        <p className="text-sm font-semibold text-slate-800">Jumlah Soal</p>
                                                        {selectedTypes.map((typeKey) => {
                                                            const option = selectOptionsByFieldKey.tipe_pertanyaan.find((item) => item.value === typeKey);
                                                            const countKey = getQuestionTypeCountFieldKey(typeKey);
                                                            const pilihanGandaPreset = resolvePilihanGandaPresetByLength(form.opsi_jawaban);
                                                            return (
                                                                <div key={typeKey} className="space-y-1.5">
                                                                    <Label htmlFor={countKey} className="text-xs font-semibold text-slate-600">
                                                                        Soal {option?.label ?? typeKey}
                                                                    </Label>
                                                                    {typeKey === 'radio' ? (
                                                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                                            <Input
                                                                                id={countKey}
                                                                                type="number"
                                                                                min={1}
                                                                                max={100}
                                                                                value={String(form[countKey] ?? '1')}
                                                                                onChange={(event) =>
                                                                                    setForm((prev) => ({
                                                                                        ...prev,
                                                                                        [countKey]: event.target.value,
                                                                                    }))
                                                                                }
                                                                                className="h-11 rounded-lg bg-white [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                                                                placeholder="Isi jumlah soal"
                                                                            />
                                                                            <Select
                                                                                value={pilihanGandaPreset}
                                                                                onValueChange={(value) => {
                                                                                    const preset = pilihanGandaPresetOptions.find((item) => item.value === value);
                                                                                    const nextOptions = (preset?.items ?? ['A', 'B']).map((item) => `Pilihan ${item}`);

                                                                                    setForm((prev) => ({
                                                                                        ...prev,
                                                                                        opsi_jawaban: nextOptions,
                                                                                    }));
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className="h-11 w-full rounded-lg data-[size=default]:h-11">
                                                                                    <SelectValue placeholder="Opsi PG" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    {pilihanGandaPresetOptions.map((presetOption) => (
                                                                                        <SelectItem key={presetOption.value} value={presetOption.value}>
                                                                                            Opsi {presetOption.label}
                                                                                        </SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                    ) : (
                                                                        <Input
                                                                            id={countKey}
                                                                            type="number"
                                                                            min={1}
                                                                            max={100}
                                                                            value={String(form[countKey] ?? '1')}
                                                                            onChange={(event) =>
                                                                                setForm((prev) => ({
                                                                                    ...prev,
                                                                                    [countKey]: event.target.value,
                                                                                }))
                                                                            }
                                                                            className="h-11 rounded-lg bg-white [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                                                            placeholder="Isi jumlah soal"
                                                                        />
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                );
                                            })()}
                                            <p className="text-xs text-slate-500">
                                                Setiap tipe pertanyaan dapat memiliki jumlah soal yang berbeda.
                                            </p>
                                        </div>
                                    ) : showChoiceOptionEditor ? (
                                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                                            {showPilihanGandaPreset && (
                                                <Select
                                                    value={pilihanGandaPreset}
                                                    onValueChange={(value) => {
                                                        const preset = pilihanGandaPresetOptions.find(
                                                            (option) => option.value === value,
                                                        );
                                                        const current = parseStringArrayLoose(form.opsi_jawaban).map(
                                                            (option) => stripPilihanGandaPrefix(option),
                                                        );
                                                        const targetSize = preset?.items.length ?? 2;
                                                        const next = Array.from(
                                                            { length: targetSize },
                                                            (_, index) => current[index] ?? '',
                                                        );

                                                        setForm((prev) => ({
                                                            ...prev,
                                                            opsi_jawaban: next,
                                                        }));
                                                    }}
                                                >
                                                    <SelectTrigger className="h-12 w-full rounded-lg data-[size=default]:h-12">
                                                        <SelectValue placeholder="Pilih jumlah opsi PG" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {pilihanGandaPresetOptions.map((option) => (
                                                            <SelectItem key={option.value} value={option.value}>
                                                                {option.items.length} ({option.label})
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                            <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                                                {(showPilihanGandaPreset
                                                    ? (pilihanGandaValues.length > 0 ? pilihanGandaValues : ['', ''])
                                                    : (choiceOptionValues.length > 0 ? choiceOptionValues : [''])
                                                ).map((optionValue, optionIndex) => (
                                                    <div key={`opsi-${optionIndex}`} className="flex items-center gap-2">
                                                        {showPilihanGandaPreset && (
                                                            <span className="inline-flex h-12 min-w-12 items-center justify-center rounded-md border border-slate-300 bg-white px-2 text-sm font-semibold text-slate-700">
                                                                {String.fromCharCode(65 + optionIndex)}
                                                            </span>
                                                        )}
                                                        <Input
                                                            value={optionValue}
                                                            onChange={(event) =>
                                                                setForm((prev) => {
                                                                    const current = showPilihanGandaPreset
                                                                        ? parseStringArrayLoose(prev.opsi_jawaban).map((option) =>
                                                                              stripPilihanGandaPrefix(option),
                                                                          )
                                                                        : parseStringArray(prev.opsi_jawaban);
                                                                    const next =
                                                                        current.length > 0
                                                                            ? [...current]
                                                                            : [''];
                                                                    next[optionIndex] = event.target.value;

                                                                    return {
                                                                        ...prev,
                                                                        opsi_jawaban: next,
                                                                    };
                                                                })
                                                            }
                                                            className="h-12 rounded-lg bg-white"
                                                            placeholder={
                                                                showPilihanGandaPreset
                                                                    ? `Isi jawaban ${String.fromCharCode(65 + optionIndex)}`
                                                                    : `Opsi ${optionIndex + 1}`
                                                            }
                                                        />
                                                        {!showPilihanGandaPreset && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-12 px-3"
                                                                onClick={() =>
                                                                    setForm((prev) => {
                                                                        const current = parseStringArray(prev.opsi_jawaban);
                                                                        const next = current.filter((_, index) => index !== optionIndex);

                                                                        return {
                                                                            ...prev,
                                                                            opsi_jawaban: next,
                                                                        };
                                                                    })
                                                                }
                                                                disabled={choiceOptionValues.length <= 1}
                                                            >
                                                                Hapus
                                                            </Button>
                                                        )}
                                                    </div>
                                                ))}
                                                {!showPilihanGandaPreset && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-12 px-3"
                                                        onClick={() =>
                                                            setForm((prev) => {
                                                                const current = parseStringArray(prev.opsi_jawaban);

                                                                return {
                                                                    ...prev,
                                                                    opsi_jawaban: [...current, ''],
                                                                };
                                                            })
                                                        }
                                                    >
                                                        Tambah Opsi
                                                    </Button>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                {showPilihanGandaPreset
                                                    ? 'Pilih jumlah opsi PG lalu isi jawaban per huruf (A, B, C, dst).'
                                                    : 'Isi opsi satu per satu agar lebih mudah dikelola.'}
                                            </p>
                                        </div>
                                    ) : field.type === 'textarea' || field.type === 'json' ? (
                                        <textarea
                                            id={field.key}
                                            value={String(form[field.key] ?? '')}
                                            onChange={(event) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    [field.key]: event.target.value,
                                                }))
                                            }
                                            rows={field.type === 'json' ? 6 : 4}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                                            placeholder={field.placeholder ?? `Isi ${field.label.toLowerCase()}`}
                                        />
                                    ) : field.type === 'file' ? (
                                        <div className="space-y-2">
                                            <Input
                                                id={field.key}
                                                type="file"
                                                accept="image/*"
                                                onChange={(event) => {
                                                    const selectedFile = event.target.files?.[0] ?? null;

                                                    setForm((prev) => ({
                                                        ...prev,
                                                        [field.key]: selectedFile,
                                                    }));
                                                }}
                                                className="h-12 cursor-pointer rounded-lg"
                                            />
                                            {isEditing && typeof editingItem?.[field.key] === 'string' && String(editingItem[field.key]).trim() !== '' && (
                                                <p className="text-xs text-slate-500">
                                                    Gambar saat ini tersimpan. Pilih file baru jika ingin mengganti.
                                                </p>
                                            )}
                                        </div>
                                    ) : isAngketPertanyaanForm && ['has_followup', 'is_required', 'followup_required', 'is_active'].includes(field.key) ? (
                                        <Select
                                            value={normalizeBoolean(form[field.key]) ? '1' : '0'}
                                            onValueChange={(value) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    [field.key]: value === '1',
                                                }))
                                            }
                                        >
                                            <SelectTrigger className="h-12 w-full rounded-lg data-[size=default]:h-12">
                                                <SelectValue placeholder={`Pilih ${field.label.toLowerCase()}`} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="0">Tidak</SelectItem>
                                                <SelectItem value="1">Ya</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    ) : selectOptions ? (
                                        <Select
                                            value={String(form[field.key] ?? '')}
                                            onValueChange={(value) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    [field.key]: value === '__empty' ? '' : value,
                                                }))
                                            }
                                        >
                                            <SelectTrigger className="h-12 w-full rounded-lg data-[size=default]:h-12">
                                                <SelectValue
                                                    placeholder={`Pilih ${field.label.toLowerCase()}`}
                                                />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {!field.required && (
                                                    <SelectItem value="__empty">- Pilih -</SelectItem>
                                                )}
                                                {selectOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : field.type === 'boolean' ? (
                                        <button
                                            id={field.key}
                                            type="button"
                                            role="switch"
                                            aria-checked={normalizeBoolean(form[field.key])}
                                            onClick={() =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    [field.key]: !normalizeBoolean(prev[field.key]),
                                                }))
                                            }
                                            className="inline-flex items-center gap-3 rounded-full pr-1 transition hover:opacity-90"
                                        >
                                            <span
                                                className={`relative h-7 w-12 rounded-full border transition-all duration-300 ease-out ${
                                                    normalizeBoolean(form[field.key])
                                                        ? 'border-emerald-500 bg-emerald-500'
                                                        : 'border-slate-300 bg-slate-300'
                                                }`}
                                            >
                                                <span
                                                    className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-all duration-300 ease-out ${
                                                        normalizeBoolean(form[field.key])
                                                            ? 'translate-x-5'
                                                            : 'translate-x-0'
                                                    }`}
                                                />
                                            </span>
                                            <span
                                                className={`text-xs font-semibold ${
                                                    normalizeBoolean(form[field.key])
                                                        ? 'text-emerald-700'
                                                        : 'text-slate-600'
                                                }`}
                                            >
                                                {normalizeBoolean(form[field.key]) ? 'Aktif' : 'Tidak Aktif'}
                                            </span>
                                        </button>
                                    ) : (
                                        <Input
                                            id={field.key}
                                            type={
                                                isAngketPertanyaanForm && field.key === 'urutan'
                                                    ? 'text'
                                                    : field.type === 'number'
                                                      ? 'number'
                                                      : field.type === 'date'
                                                        ? 'date'
                                                        : 'text'
                                            }
                                            inputMode={
                                                isAngketPertanyaanForm && field.key === 'urutan'
                                                    ? 'numeric'
                                                    : undefined
                                            }
                                            pattern={
                                                isAngketPertanyaanForm && field.key === 'urutan'
                                                    ? '[0-9]*'
                                                    : undefined
                                            }
                                            value={String(form[field.key] ?? '')}
                                            onChange={(event) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    [field.key]: event.target.value,
                                                }))
                                            }
                                            className={`h-12 rounded-lg ${
                                                field.type === 'number'
                                                    ? '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
                                                    : ''
                                            }`}
                                            placeholder={field.placeholder ?? `Isi ${field.label.toLowerCase()}`}
                                        />
                                    )}
                                    {field.type === 'json' && !(isAngketPertanyaanForm && field.key === 'opsi_jawaban') && (
                                        <p className="text-xs text-slate-500">
                                            Isi dalam format JSON valid. Contoh: [1,2,3]
                                        </p>
                                    )}
                                </div>
                                );
                            })}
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
                open={isQuickAngketFormDialogOpen}
                onOpenChange={(open) => {
                    setIsQuickAngketFormDialogOpen(open);

                    if (!open) {
                        setQuickAngketForm(defaultQuickAngketFormState);
                    }
                }}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Tambah Form Angket</DialogTitle>
                        <DialogDescription>
                            Buat data master Form Angket sebagai versi utama sebelum mengelola pertanyaan.
                        </DialogDescription>
                    </DialogHeader>

                    <form className="space-y-4" onSubmit={(event) => void handleQuickAngketFormSubmit(event)}>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-form-kode">Kode</Label>
                            <Input
                                id="quick-angket-form-kode"
                                value={quickAngketForm.kode}
                                onChange={(event) =>
                                    setQuickAngketForm((prev) => ({ ...prev, kode: event.target.value }))
                                }
                                placeholder="Contoh: AF-2026"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-form-nama">Nama</Label>
                            <Input
                                id="quick-angket-form-nama"
                                value={quickAngketForm.nama}
                                onChange={(event) =>
                                    setQuickAngketForm((prev) => ({ ...prev, nama: event.target.value }))
                                }
                                placeholder="Nama Form Angket"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-form-versi">Versi</Label>
                            <Input
                                id="quick-angket-form-versi"
                                type="number"
                                value={quickAngketForm.versi}
                                onChange={(event) =>
                                    setQuickAngketForm((prev) => ({ ...prev, versi: event.target.value }))
                                }
                                placeholder="Contoh: 1"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-form-deskripsi">Deskripsi</Label>
                            <textarea
                                id="quick-angket-form-deskripsi"
                                value={quickAngketForm.deskripsi}
                                onChange={(event) =>
                                    setQuickAngketForm((prev) => ({ ...prev, deskripsi: event.target.value }))
                                }
                                rows={3}
                                className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                                placeholder="Deskripsi singkat form angket (opsional)"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Status Aktif</Label>
                            <Select
                                value={quickAngketForm.is_active ? '1' : '0'}
                                onValueChange={(value) =>
                                    setQuickAngketForm((prev) => ({
                                        ...prev,
                                        is_active: value === '1',
                                    }))
                                }
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Pilih status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">Aktif</SelectItem>
                                    <SelectItem value="0">Tidak Aktif</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setIsQuickAngketFormDialogOpen(false);
                                    setQuickAngketForm(defaultQuickAngketFormState);
                                }}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={isSubmittingQuickAngketForm}>
                                <Save className="mr-1 h-4 w-4" />
                                Simpan Form
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isQuickAngketSectionDialogOpen}
                onOpenChange={(open) => {
                    setIsQuickAngketSectionDialogOpen(open);

                    if (!open) {
                        setQuickAngketSection(defaultQuickAngketSectionState);
                        setSectionConfigType('radio');
                    }
                }}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Tambah Section Angket</DialogTitle>
                        <DialogDescription>
                            Tambahkan section lalu atur komposisi jenis pertanyaan untuk section ini.
                        </DialogDescription>
                    </DialogHeader>

                    <form className="space-y-4" onSubmit={(event) => void handleQuickAngketSectionSubmit(event)}>
                        <div className="space-y-2">
                            <Label>Form Angket</Label>
                            <Select
                                value={quickAngketSection.angket_form_id}
                                onValueChange={(value) =>
                                    setQuickAngketSection((prev) => ({
                                        ...prev,
                                        angket_form_id: value,
                                    }))
                                }
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Pilih form angket" />
                                </SelectTrigger>
                                <SelectContent>
                                    {(lookupOptions.angket_form_id ?? []).map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-section-kode">Kode</Label>
                            <Input
                                id="quick-angket-section-kode"
                                value={quickAngketSection.kode}
                                onChange={(event) =>
                                    setQuickAngketSection((prev) => ({ ...prev, kode: event.target.value }))
                                }
                                placeholder="Contoh: A.1"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-section-nama">Nama</Label>
                            <Input
                                id="quick-angket-section-nama"
                                value={quickAngketSection.nama}
                                onChange={(event) =>
                                    setQuickAngketSection((prev) => ({ ...prev, nama: event.target.value }))
                                }
                                placeholder="Nama section"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-section-urutan">Urutan</Label>
                            <Input
                                id="quick-angket-section-urutan"
                                type="number"
                                value={quickAngketSection.urutan}
                                onChange={(event) =>
                                    setQuickAngketSection((prev) => ({ ...prev, urutan: event.target.value }))
                                }
                                placeholder="Contoh: 1"
                            />
                        </div>
                        <div className="space-y-3">
                            <Label className="text-sm font-semibold text-slate-800">Setting Tipe Pertanyaan</Label>
                            {(['radio', 'text', 'textarea', 'checkbox'] as const).map((typeKey) => {
                                const ui = pertanyaanTypeButtonStyle[typeKey];
                                const isActive = sectionConfigType === typeKey;
                                const Icon =
                                    ui.icon === 'circle'
                                        ? CircleDot
                                        : ui.icon === 'book'
                                          ? BookOpenText
                                          : ui.icon === 'list'
                                            ? ListChecks
                                            : ui.icon === 'text'
                                              ? TextCursorInput
                                              : Sparkles;

                                return (
                                    <div key={typeKey} className="space-y-2">
                                        <button
                                            type="button"
                                            className={`flex w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-center text-sm font-semibold transition ${
                                                isActive ? `${ui.activeClassName} shadow-sm` : `bg-white ${ui.idleClassName}`
                                            }`}
                                            onClick={() => setSectionConfigType(typeKey)}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {ui.label}
                                            <ChevronDown
                                                className={`ml-1 h-4 w-4 transition-transform ${isActive ? 'rotate-180' : 'rotate-0'}`}
                                            />
                                        </button>

                                        {isActive && (
                                            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                                                <div className="space-y-2">
                                                    <Label className="text-sm font-semibold text-slate-700">
                                                        Jumlah Pertanyaan
                                                    </Label>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        value={
                                                            typeKey === 'radio'
                                                                ? quickAngketSection.jumlah_pg
                                                                : typeKey === 'text'
                                                                  ? quickAngketSection.jumlah_isian
                                                                  : typeKey === 'textarea'
                                                                    ? quickAngketSection.jumlah_essay
                                                                    : quickAngketSection.jumlah_checklist
                                                        }
                                                        onChange={(event) =>
                                                            setQuickAngketSection((prev) => ({
                                                                ...prev,
                                                                jumlah_pg:
                                                                    typeKey === 'radio' ? event.target.value : prev.jumlah_pg,
                                                                jumlah_isian:
                                                                    typeKey === 'text' ? event.target.value : prev.jumlah_isian,
                                                                jumlah_essay:
                                                                    typeKey === 'textarea' ? event.target.value : prev.jumlah_essay,
                                                                jumlah_checklist:
                                                                    typeKey === 'checkbox'
                                                                        ? event.target.value
                                                                        : prev.jumlah_checklist,
                                                            }))
                                                        }
                                                        placeholder="Contoh: 20"
                                                        className="h-11 rounded-lg bg-white"
                                                    />
                                                </div>

                                                {typeKey === 'radio' && (
                                                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                                                        <div className="space-y-2">
                                                            <Label className="text-sm font-semibold text-slate-700">
                                                                Opsi PG
                                                            </Label>
                                                            <Select
                                                                value={quickAngketSection.opsi_pg_preset}
                                                                onValueChange={(value) =>
                                                                    setQuickAngketSection((prev) => ({
                                                                        ...prev,
                                                                        opsi_pg_preset: value,
                                                                    }))
                                                                }
                                                            >
                                                                <SelectTrigger className="h-11 bg-white">
                                                                    <SelectValue placeholder="Pilih opsi PG" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {pilihanGandaPresetOptions.map((item) => (
                                                                        <SelectItem key={item.value} value={item.value}>
                                                                            {item.items.length} ({item.label})
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-sm font-semibold text-slate-700">
                                                                Pakai Followup
                                                            </Label>
                                                            <Select
                                                                value={quickAngketSection.pakai_followup_pg ? '1' : '0'}
                                                                onValueChange={(value) =>
                                                                    setQuickAngketSection((prev) => ({
                                                                        ...prev,
                                                                        pakai_followup_pg: value === '1',
                                                                    }))
                                                                }
                                                            >
                                                                <SelectTrigger className="h-11 bg-white">
                                                                    <SelectValue placeholder="Pilih" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="0">Tidak</SelectItem>
                                                                    <SelectItem value="1">Ya</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quick-angket-section-keterangan">Keterangan</Label>
                            <textarea
                                id="quick-angket-section-keterangan"
                                value={quickAngketSection.keterangan}
                                onChange={(event) =>
                                    setQuickAngketSection((prev) => ({ ...prev, keterangan: event.target.value }))
                                }
                                rows={3}
                                className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                                placeholder="Keterangan section (opsional)"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Status Aktif</Label>
                            <Select
                                value={quickAngketSection.is_active ? '1' : '0'}
                                onValueChange={(value) =>
                                    setQuickAngketSection((prev) => ({
                                        ...prev,
                                        is_active: value === '1',
                                    }))
                                }
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Pilih status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">Aktif</SelectItem>
                                    <SelectItem value="0">Tidak Aktif</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setIsQuickAngketSectionDialogOpen(false);
                                    setQuickAngketSection(defaultQuickAngketSectionState);
                                    setSectionConfigType('radio');
                                }}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={isSubmittingQuickAngketSection}>
                                <Save className="mr-1 h-4 w-4" />
                                Simpan Section
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isBiayaKebijakanDialogOpen}
                onOpenChange={(open) => {
                    setIsBiayaKebijakanDialogOpen(open);
                    if (!open) {
                        setBiayaKebijakanTarget(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Atur Kebijakan Biaya</DialogTitle>
                        <DialogDescription>
                            {biayaKebijakanTarget
                                ? `Atur mode pembayaran dan nominal kebijakan untuk ${String(biayaKebijakanTarget.nama_lengkap ?? 'pendaftar ini')}.`
                                : 'Atur mode pembayaran dan nominal kebijakan pendaftar.'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Mode Pembayaran</Label>
                            <Select value={biayaKebijakanMode} onValueChange={(value) => setBiayaKebijakanMode(value as 'normal' | 'kebijakan_cash' | 'kebijakan_midtrans_manual')}>
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Pilih mode pembayaran" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="normal">Normal (biaya standar)</SelectItem>
                                    <SelectItem value="kebijakan_cash">Kebijakan Cash</SelectItem>
                                    <SelectItem value="kebijakan_midtrans_manual">Kebijakan Midtrans Manual</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {biayaKebijakanMode === 'kebijakan_midtrans_manual' && (
                            <div className="space-y-2">
                                <Label htmlFor="biaya-kebijakan-nominal">Nominal Bayar</Label>
                                <Input
                                    id="biaya-kebijakan-nominal"
                                    type="number"
                                    min={1}
                                    value={biayaKebijakanNominal}
                                    onChange={(event) => setBiayaKebijakanNominal(event.target.value)}
                                    placeholder="Contoh: 350000"
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="biaya-kebijakan-catatan">Catatan (Opsional)</Label>
                            <Input
                                id="biaya-kebijakan-catatan"
                                value={biayaKebijakanCatatan}
                                onChange={(event) => setBiayaKebijakanCatatan(event.target.value)}
                                placeholder="Contoh: Kebijakan untuk keluarga SDM"
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setIsBiayaKebijakanDialogOpen(false);
                                setBiayaKebijakanTarget(null);
                            }}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            disabled={typeof biayaKebijakanTarget?.id !== 'number' || biayaKebijakanSavingId === biayaKebijakanTarget?.id}
                            onClick={() => void handleSaveBiayaKebijakan()}
                        >
                            Simpan
                        </Button>
                    </DialogFooter>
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
                        <DialogTitle>Hapus {title}</DialogTitle>
                        <DialogDescription>
                            Data ini akan dihapus permanen. Lanjutkan?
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
                        <DialogTitle>Import Data {title}</DialogTitle>
                        <DialogDescription>
                            Gunakan template agar format data sesuai dan import berjalan lancar.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                        <h4 className="text-sm font-semibold text-slate-900">
                            Petunjuk Pengisian File
                        </h4>
                        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
                            <li>Gunakan kolom sesuai template yang diunduh.</li>
                            <li>Format tanggal pakai `yy/mm/dd` atau `YYYY-MM-DD`.</li>
                            <li>Status boolean gunakan teks `Aktif` / `Tidak Aktif`.</li>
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
                                {importFile ? `File terpilih: ${importFile.name}` : 'Belum ada file dipilih.'}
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

MasterDataIndex.layout = (props: MasterDataIndexProps) => ({
    ...(function () {
        const endpointPath = new URL(props.endpoint, 'http://localhost').pathname.replace('/api/v1', '');
        const isEraport = endpointPath.startsWith('/eraport');
        const sectionTitle = isEraport ? 'E-Raport' : 'Master Data';
        const sectionHref = props.currentTeam
            ? `/${props.currentTeam.slug}${isEraport ? '/eraport/aspeks' : '/master/tahun-ajaran'}`
            : isEraport
              ? '/eraport/aspeks'
              : '/master/tahun-ajaran';

        const lastHref = props.currentTeam
            ? `/${props.currentTeam.slug}${endpointPath}`
            : endpointPath;

        return {
            breadcrumbs: [
                {
                    title: 'Dashboard',
                    href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
                },
                {
                    title: sectionTitle,
                    href: sectionHref,
                },
                {
                    title: props.title,
                    href: lastHref,
                },
            ],
        };
    })(),
});
