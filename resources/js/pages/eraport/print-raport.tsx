import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronLeft, Printer } from 'lucide-react';
import type { CSSProperties } from 'react';

type SkalaItem = {
    kode?: string | null;
};

type RaportDetail = {
    id: number;
    eraport_indikator_id: number;
    narasi?: string | null;
    skala_capaian?: SkalaItem | null;
    skalaCapaian?: SkalaItem | null;
};

type RaportItem = {
    id: number;
    semester: number;
    status: string;
    catatan_wali_kelas?: string | null;
    catatan_kepala_sekolah?: string | null;
    berat_badan?: number | string | null;
    tinggi_badan?: number | null;
    kehadiran_sakit?: number | null;
    kehadiran_izin?: number | null;
    kehadiran_alpha?: number | null;
    pendaftar?: {
        nomor_pendaftaran?: string | null;
        nama_lengkap?: string | null;
    } | null;
    tahun_ajaran?: {
        nama?: string | null;
    } | null;
    kelas?: {
        nama?: string | null;
    } | null;
    details?: RaportDetail[];
};

type IndikatorItem = {
    id: number;
    kategori?: string | null;
    sub_tahap?: string | null;
    indikator?: string | null;
    aspek?: {
        nama?: string | null;
        render_mode?: 'matriks' | 'naratif' | null;
    } | null;
};

type GroupedRow = {
    title: string;
    indikators: IndikatorItem[];
    renderMode: 'matriks' | 'naratif';
};

type PageRow =
    | { kind: 'group'; groupTitle: string; groupNumber: number; continued: boolean }
    | { kind: 'indikator'; indikator: IndikatorItem; itemIndex: number };

type NarrativeSection = {
    title: string;
    paragraph: string;
};

type PrintSetting = {
    paper_size?: 'A4' | 'F4' | 'LETTER' | 'LEGAL';
    orientation?: 'portrait' | 'landscape';
    margin_mm?: number;
    default_print_format?: 'matriks' | 'naratif' | 'hybrid';
    print_theme?: 'classic' | 'sky';
    show_logo?: boolean;
    logo_url?: string | null;
    header_title?: string | null;
    header_subtitle?: string | null;
    narrative_title?: string | null;
    show_page_number?: boolean;
};

const scaleCodes = ['BB', 'MB', 'BSH', 'BSB'] as const;
const MAX_ROWS_FIRST_PAGE = 26;
const MAX_ROWS_NEXT_PAGE = 30;
const defaultPrintSetting: Required<PrintSetting> = {
    paper_size: 'A4',
    orientation: 'portrait',
    margin_mm: 8,
    default_print_format: 'hybrid',
    print_theme: 'classic',
    show_logo: true,
    logo_url: null,
    header_title: 'Lembar E-Raport TK/PAUD',
    header_subtitle: '',
    narrative_title: 'Laporan Perkembangan Peserta Didik',
    show_page_number: true,
};

function normalizeScaleCode(value: string | null | undefined): string {
    return String(value ?? '').trim().toUpperCase();
}

function alphaLabel(index: number): string {
    const base = 'abcdefghijklmnopqrstuvwxyz';

    if (index < 0) return 'a';
    if (index < base.length) return base[index] ?? 'a';

    const first = Math.floor(index / base.length) - 1;
    const second = index % base.length;

    return `${base[first] ?? 'a'}${base[second] ?? 'a'}`;
}

function buildPagedRows(groups: GroupedRow[]): PageRow[][] {
    if (groups.length === 0) {
        return [];
    }

    const pages: PageRow[][] = [[]];
    let pageIndex = 0;

    const ensureCapacity = (needRows: number): void => {
        const limit = pageIndex === 0 ? MAX_ROWS_FIRST_PAGE : MAX_ROWS_NEXT_PAGE;
        if (pages[pageIndex].length + needRows <= limit) {
            return;
        }

        pages.push([]);
        pageIndex += 1;
    };

    groups.forEach((group, groupIndex) => {
        const groupNumber = groupIndex + 1;
        ensureCapacity(2);
        pages[pageIndex].push({
            kind: 'group',
            groupTitle: group.title,
            groupNumber,
            continued: false,
        });

        group.indikators.forEach((indikator, itemIndex) => {
            const beforePage = pageIndex;
            ensureCapacity(1);

            if (beforePage !== pageIndex) {
                pages[pageIndex].push({
                    kind: 'group',
                    groupTitle: group.title,
                    groupNumber,
                    continued: true,
                });
            }

            pages[pageIndex].push({
                kind: 'indikator',
                indikator,
                itemIndex,
            });
        });
    });

    return pages;
}

function titleCase(input: string): string {
    return input
        .toLowerCase()
        .split(' ')
        .filter((part) => part !== '')
        .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
        .join(' ');
}

function buildNarrativeSections(
    groups: GroupedRow[],
    detailByIndikatorId: Map<number, RaportDetail>,
): NarrativeSection[] {
    return groups.map((group) => {
        const narasiRows = group.indikators
            .map((indikator) => detailByIndikatorId.get(indikator.id)?.narasi)
            .map((text) => String(text ?? '').trim())
            .filter((text) => text !== '');

        if (narasiRows.length > 0) {
            return {
                title: String(group.title || 'Lainnya').toUpperCase(),
                paragraph: narasiRows.join('\n\n'),
            };
        }

        const indikatorPreview = group.indikators
            .slice(0, 3)
            .map((item) => String(item.indikator ?? '').trim())
            .filter((text) => text !== '')
            .join('; ');

        return {
            title: String(group.title || 'Lainnya').toUpperCase(),
            paragraph:
                indikatorPreview !== ''
                    ? `Ananda menunjukkan perkembangan pada area ini, khususnya: ${indikatorPreview}.`
                    : 'Ananda menunjukkan perkembangan yang baik pada area ini.',
        };
    });
}

function formatNumberValue(value: number | string | null | undefined, suffix: string = ''): string {
    if (value === null || value === undefined || String(value).trim() === '') {
        return '-';
    }

    const asNumber = Number(String(value).replace(',', '.'));
    if (!Number.isFinite(asNumber)) {
        return '-';
    }

    const formatted = Number.isInteger(asNumber)
        ? String(asNumber)
        : new Intl.NumberFormat('id-ID', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(asNumber);

    return suffix === '' ? formatted : `${formatted} ${suffix}`;
}

function getCssPageSize(paperSize: string): string {
    const normalized = String(paperSize).toUpperCase();
    if (normalized === 'F4') return '210mm 330mm';
    if (normalized === 'LETTER') return 'Letter';
    if (normalized === 'LEGAL') return 'Legal';
    return 'A4';
}

function getPageSizeMm(
    paperSize: string,
    orientation: 'portrait' | 'landscape',
): { width: number; height: number } {
    const normalized = String(paperSize).toUpperCase();
    let width = 210;
    let height = 297;

    if (normalized === 'F4') {
        width = 210;
        height = 330;
    } else if (normalized === 'LETTER') {
        width = 216;
        height = 279;
    } else if (normalized === 'LEGAL') {
        width = 216;
        height = 356;
    }

    if (orientation === 'landscape') {
        return { width: height, height: width };
    }

    return { width, height };
}

function semesterLabel(semester: number): string {
    if (semester === 1) return 'satu';
    if (semester === 2) return 'dua';
    return '-';
}

export default function EraportPrintRaportPage() {
    const page = usePage().props as {
        raport: RaportItem;
        indikators: IndikatorItem[];
        back_url?: string;
        print_context?: 'admin' | 'user' | string;
        print_settings?: PrintSetting;
    };
    const raport = page.raport;
    const indikators = page.indikators;
    const backUrl = page.back_url;
    const printContext = page.print_context;
    const rawPrintSetting = page.print_settings ?? {};
    const printSetting = {
        ...defaultPrintSetting,
        ...rawPrintSetting,
    };
    const headerTitle = String(printSetting.header_title ?? '').trim() || defaultPrintSetting.header_title;
    const headerSubtitle = String(printSetting.header_subtitle ?? '').trim();
    const narrativeTitle = String(printSetting.narrative_title ?? '').trim() || defaultPrintSetting.narrative_title;

    const detailByIndikatorId = new Map<number, RaportDetail>();
    for (const detail of raport.details ?? []) {
        detailByIndikatorId.set(detail.eraport_indikator_id, detail);
    }

    const activeFormat = printSetting.default_print_format;
    const useHybrid = activeFormat === 'hybrid';

    const groupedRows: GroupedRow[] = [];
    for (const indikator of indikators) {
        const title =
            String(indikator.kategori ?? '').trim() ||
            String(indikator.aspek?.nama ?? '').trim() ||
            'Lainnya';
        const aspekRenderMode = indikator.aspek?.render_mode === 'naratif' ? 'naratif' : 'matriks';
        const renderMode = useHybrid
            ? aspekRenderMode
            : (activeFormat === 'naratif' ? 'naratif' : 'matriks');

        const existing = groupedRows.find((item) => item.title === title && item.renderMode === renderMode);
        if (existing) {
            existing.indikators.push(indikator);
            continue;
        }

        groupedRows.push({
            title,
            indikators: [indikator],
            renderMode,
        });
    }

    const matrixGroups = groupedRows.filter((group) => group.renderMode === 'matriks');
    const narrativeGroups = groupedRows.filter((group) => group.renderMode === 'naratif');
    const pages = buildPagedRows(matrixGroups);
    const narrativeSections = buildNarrativeSections(narrativeGroups, detailByIndikatorId);
    const appName = String(import.meta.env.VITE_APP_NAME ?? 'TK/PAUD').trim() || 'TK/PAUD';
    const isNarrative = activeFormat === 'naratif';
    const isHybrid = activeFormat === 'hybrid';
    const isSkyTheme = printSetting.print_theme === 'sky';
    const printDate = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());
    const semesterText = semesterLabel(Number(raport.semester));
    const pageSize = getCssPageSize(String(printSetting.paper_size ?? defaultPrintSetting.paper_size));
    const marginMm = Number.isFinite(Number(printSetting.margin_mm)) ? Number(printSetting.margin_mm) : 8;
    const printLogoUrl = String(printSetting.logo_url ?? '').trim() || '/favicon.svg';
    const pageSizeMm = getPageSizeMm(
        String(printSetting.paper_size ?? defaultPrintSetting.paper_size),
        printSetting.orientation ?? 'portrait',
    );
    const printContentHeightMm = Math.max(120, pageSizeMm.height - (marginMm * 2));

    return (
        <>
            <Head title="Cetak E-Raport" />
            <style>{`
                .report-design {
                    position: relative;
                    overflow: hidden;
                    background: linear-gradient(180deg, #f8fdff 0%, #eef8ff 58%, #e5f3ff 100%);
                    border: 1px solid #7dd3fc;
                    box-shadow: 0 16px 40px -24px rgba(15, 23, 42, 0.45);
                }

                .report-design::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background:
                        radial-gradient(620px 160px at 50% -30px, rgba(125, 211, 252, 0.28), transparent 75%);
                    pointer-events: none;
                    z-index: 0;
                }

                .report-design::after {
                    content: '';
                    position: absolute;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    height: 190px;
                    background:
                        radial-gradient(260px 86px at 12% 100%, rgba(191, 219, 254, 0.72) 60%, transparent 62%),
                        radial-gradient(300px 96px at 40% 100%, rgba(147, 197, 253, 0.62) 60%, transparent 62%),
                        radial-gradient(280px 90px at 70% 100%, rgba(186, 230, 253, 0.68) 60%, transparent 62%),
                        radial-gradient(240px 82px at 92% 100%, rgba(191, 219, 254, 0.7) 60%, transparent 62%),
                        radial-gradient(120px 58px at 4% 100%, rgba(191, 219, 254, 0.95) 62%, transparent 64%),
                        radial-gradient(150px 68px at 17% 100%, rgba(224, 242, 254, 0.96) 62%, transparent 64%),
                        radial-gradient(118px 56px at 32% 100%, rgba(186, 230, 253, 0.9) 62%, transparent 64%),
                        radial-gradient(156px 74px at 49% 100%, rgba(224, 242, 254, 0.95) 62%, transparent 64%),
                        radial-gradient(120px 58px at 64% 100%, rgba(191, 219, 254, 0.95) 62%, transparent 64%),
                        radial-gradient(146px 68px at 80% 100%, rgba(224, 242, 254, 0.97) 62%, transparent 64%),
                        radial-gradient(116px 56px at 94% 100%, rgba(191, 219, 254, 0.95) 62%, transparent 64%),
                        linear-gradient(180deg, rgba(186, 230, 253, 0) 0%, rgba(186, 230, 253, 0.46) 46%, rgba(191, 219, 254, 0.74) 100%);
                    pointer-events: none;
                    z-index: 0;
                }

                .report-content {
                    position: relative;
                    z-index: 2;
                }

                .report-watermark {
                    position: absolute;
                    inset: 150px 0 auto 0;
                    display: flex;
                    justify-content: center;
                    pointer-events: none;
                    opacity: 0.045;
                    z-index: 1;
                }

                .report-watermark img {
                    width: 360px;
                    height: 360px;
                    object-fit: contain;
                }

                @media print {
                    @page {
                        size: ${pageSize} ${printSetting.orientation};
                        margin: ${marginMm}mm;
                    }

                    .print-sheet {
                        font-family: "Times New Roman", Times, serif !important;
                        min-height: var(--report-min-height) !important;
                    }

                    .print-raport-table,
                    .print-raport-table th,
                    .print-raport-table td,
                    .print-narative-table,
                    .print-narative-table td,
                    .print-narative-table th {
                        border-width: 0.5pt !important;
                        border-color: #000 !important;
                    }

                    .print-raport-table {
                        font-size: 10.5pt !important;
                    }

                    .print-row-indikator td {
                        line-height: 1.15 !important;
                    }

                    .report-design {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        forced-color-adjust: none !important;
                        box-shadow: none !important;
                    }

                    .report-design::before,
                    .report-design::after {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        forced-color-adjust: none !important;
                    }

                    .report-watermark {
                        opacity: 0.03 !important;
                        inset: 120px 0 auto 0 !important;
                    }
                }
            `}</style>

            <div className="min-h-screen bg-slate-100 px-3 py-4 sm:px-5 print:bg-white print:px-0 print:py-0">
                <div
                    className={`print-sheet mx-auto max-w-5xl rounded-2xl p-4 sm:p-6 print:max-w-none print:rounded-none print:p-0 print:font-['Times_New_Roman',Times,serif] ${isSkyTheme ? 'report-design' : 'border border-slate-300 bg-white shadow-sm'}`}
                    style={{ '--report-min-height': `${printContentHeightMm}mm` } as CSSProperties}
                >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
                        <div>
                            <h1 className="text-lg font-semibold text-slate-900">Cetak E-Raport</h1>
                            <p className="text-xs text-slate-600">
                                Format cetak mengikuti Setting E-Raport: <span className="font-semibold">{activeFormat}</span>.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href={backUrl ?? (printContext === 'user' ? '/user/raport' : '/')}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Kembali
                            </Link>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-700"
                            >
                                <Printer className="h-4 w-4" />
                                Cetak / PDF
                            </button>
                        </div>
                    </div>

                    {isSkyTheme && (
                        <div className="report-watermark">
                            <img src={printLogoUrl} alt="" aria-hidden="true" />
                        </div>
                    )}

                    <div className="report-content">
                    {isNarrative ? (
                        <section className="px-1 print:px-4">
                            <div className="mb-4 text-center">
                                {printSetting.show_logo && (
                                    <img
                                        src={printLogoUrl}
                                        alt="Logo Sekolah"
                                        className="mx-auto h-20 w-20 object-contain"
                                    />
                                )}
                                <h2 className="mt-2 text-[27px] font-bold uppercase tracking-wide">
                                    {narrativeTitle}
                                </h2>
                                <p className="text-lg font-semibold">Tahun Ajaran {raport.tahun_ajaran?.nama ?? '-'}</p>
                                {printSetting.show_page_number && (
                                    <p className="text-sm text-slate-700">Halaman 1 dari 1</p>
                                )}
                            </div>

                            <table className="print-narative-table mb-3 w-full border-collapse border border-black text-[16px]">
                                <tbody>
                                    <tr>
                                        <td className="w-1/2 border border-black px-3 py-2">
                                            <div className="flex gap-2">
                                                <span className="w-24 font-semibold">Nama</span>
                                                <span>:</span>
                                                <span>{raport.pendaftar?.nama_lengkap ?? '-'}</span>
                                            </div>
                                            <div className="mt-1 flex gap-2">
                                                <span className="w-24 font-semibold">Kelompok</span>
                                                <span>:</span>
                                                <span>{raport.kelas?.nama ?? '-'}</span>
                                            </div>
                                        </td>
                                        <td className="w-1/2 border border-black px-3 py-2">
                                            <div className="flex gap-2">
                                                <span className="w-32 font-semibold">Semester</span>
                                                <span>:</span>
                                                <span>
                                                    {raport.semester} ({semesterText})
                                                </span>
                                            </div>
                                            <div className="mt-1 flex gap-2">
                                                <span className="w-32 font-semibold">Fase</span>
                                                <span>:</span>
                                                <span>Fondasi</span>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            {narrativeSections.map((section) => (
                                <div key={section.title} className="print-narative-table border border-black">
                                    <div className="border-b border-black px-3 py-1 text-[17px] font-bold uppercase">
                                        {titleCase(section.title)}
                                    </div>
                                    <p className="whitespace-pre-line px-3 py-2 text-justify text-[15px] leading-7">
                                        {section.paragraph}
                                    </p>
                                </div>
                            ))}

                            <table className="print-narative-table mt-3 w-full border-collapse border border-black text-[15px]">
                                <tbody>
                                    <tr>
                                        <td className="w-[45%] border border-black px-3 py-2 align-top">
                                            <p className="font-bold">Pertumbuhan</p>
                                            <p>Berat Badan : {formatNumberValue(raport.berat_badan, 'kg')}</p>
                                            <p>Tinggi Badan : {formatNumberValue(raport.tinggi_badan, 'cm')}</p>
                                        </td>
                                        <td className="w-[55%] border border-black px-3 py-2 align-top">
                                            <p className="font-bold">Kehadiran</p>
                                            <p>
                                                Sakit : {formatNumberValue(raport.kehadiran_sakit)}
                                                &nbsp;&nbsp;&nbsp; Alpha : {formatNumberValue(raport.kehadiran_alpha)}
                                            </p>
                                            <p>Izin : {formatNumberValue(raport.kehadiran_izin)}</p>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            <div className="mt-8 grid grid-cols-2 gap-8 text-[15px]">
                                <div>
                                    <p>Mengetahui,</p>
                                    <p>Kepala {appName}</p>
                                    <div className="h-20" />
                                    <p className="inline-block border-t border-black pt-0.5 font-semibold">
                                        .....................................
                                    </p>
                                </div>
                                <div>
                                    <p className="text-right">{printDate}</p>
                                    <p className="text-right">Guru Kelas</p>
                                    <div className="h-20" />
                                    <p className="text-right">
                                        <span className="inline-block border-t border-black pt-0.5 font-semibold">
                                            .....................................
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </section>
                    ) : (
                        <>
                            {pages.length === 0 && (
                                <section className="px-1 print:px-4">
                                    <div className="rounded border border-slate-300 px-4 py-3 text-sm text-slate-700">
                                        Tidak ada aspek dengan mode matriks pada raport ini.
                                    </div>
                                </section>
                            )}

                            {pages.map((pageRows, pageIndex) => (
                                <section
                                    key={`print-page-${pageIndex + 1}`}
                                    className={`${pageIndex > 0 ? 'mt-6 print:mt-0' : ''} px-1 print:px-4`}
                                    style={
                                        pageIndex > 0
                                            ? {
                                                breakBefore: 'page',
                                                pageBreakBefore: 'always',
                                            }
                                            : undefined
                                    }
                                >
                                    <div className="mb-3 border-b border-slate-500 pb-3">
                                        <div className="text-center">
                                            {printSetting.show_logo && (
                                                <img
                                                    src={printLogoUrl}
                                                    alt="Logo Sekolah"
                                                    className="mx-auto mb-1.5 h-16 w-16 object-contain print:h-14 print:w-14"
                                                />
                                            )}
                                            <h2 className="text-[18px] font-bold uppercase leading-tight tracking-normal text-slate-900 print:text-[15px]">
                                                {headerTitle}
                                            </h2>
                                            <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-slate-700 print:text-[11px]">
                                                {headerSubtitle !== '' ? headerSubtitle : appName}
                                            </p>
                                           
                                        </div>

                                        {pageIndex === 0 ? (
                                            <div className="mt-3 grid gap-x-4 gap-y-1.5 rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-800 print:rounded-none print:border-slate-400 print:px-2 print:py-1.5 print:text-[10.5px] sm:grid-cols-2">
                                                <p>
                                                    <span className="inline-block w-[110px] font-semibold">Nama Siswa</span>
                                                    <span>: {raport.pendaftar?.nama_lengkap ?? '-'}</span>
                                                </p>
                                                <p>
                                                    <span className="inline-block w-[110px] font-semibold">No. Pendaftaran</span>
                                                    <span>: {raport.pendaftar?.nomor_pendaftaran ?? '-'}</span>
                                                </p>
                                                <p>
                                                    <span className="inline-block w-[110px] font-semibold">Tahun Ajaran</span>
                                                    <span>: {raport.tahun_ajaran?.nama ?? '-'}</span>
                                                </p>
                                                <p>
                                                    <span className="inline-block w-[110px] font-semibold">Semester / Kelas</span>
                                                    <span>: {raport.semester} / {raport.kelas?.nama ?? '-'}</span>
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="mt-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-700 print:text-[10px]">
                                                Lanjutan Materi Pembelajaran
                                            </p>
                                        )}
                                    </div>

                                    <div className="overflow-x-auto print:overflow-visible">
                                        <table className="print-raport-table min-w-full table-fixed border-collapse border border-black text-sm print:text-[11px]">
                                            <colgroup>
                                                <col />
                                                <col className="w-[44px]" />
                                                <col className="w-[44px]" />
                                                <col className="w-[44px]" />
                                                <col className="w-[44px]" />
                                            </colgroup>
                                            <thead>
                                                <tr>
                                                    <th className="border border-black px-2 py-2 text-center font-bold text-slate-900">
                                                        Materi Pembelajaran
                                                    </th>
                                                    {scaleCodes.map((code) => (
                                                        <th
                                                            key={`${code}-${pageIndex}`}
                                                            className="border border-black px-1 py-2 text-center font-bold text-slate-900"
                                                        >
                                                            {code}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {pageRows.map((row, idx) => {
                                                    if (row.kind === 'group') {
                                                        return (
                                                            <tr key={`group-${pageIndex}-${idx}-${row.groupNumber}`}>
                                                                <td
                                                                    colSpan={5}
                                                                    className="h-7 border border-black px-2 py-1 text-sm font-bold text-slate-900 print:h-6"
                                                                >
                                                                    {row.groupNumber}. {row.groupTitle}
                                                                    {row.continued ? ' (lanjutan)' : ''}
                                                                </td>
                                                            </tr>
                                                        );
                                                    }

                                                    const detail = detailByIndikatorId.get(row.indikator.id);
                                                    const skala = detail?.skalaCapaian ?? detail?.skala_capaian;
                                                    const selectedCode = normalizeScaleCode(skala?.kode);
                                                    const subTahap = String(row.indikator.sub_tahap ?? '').trim();
                                                    const indikatorText = String(row.indikator.indikator ?? '').trim() || '-';

                                                    return (
                                                        <tr key={`indikator-${pageIndex}-${row.indikator.id}`} className="print-row-indikator">
                                                            <td className="h-8 border border-black px-2 py-1 align-top text-slate-800 print:h-7 print:leading-tight">
                                                                <span className="mr-1 text-xs text-slate-600">
                                                                    {alphaLabel(row.itemIndex)})
                                                                </span>
                                                                {subTahap !== '' && (
                                                                    <span className="mr-1 font-medium text-slate-900">
                                                                        {subTahap}:
                                                                    </span>
                                                                )}
                                                                <span>{indikatorText}</span>
                                                            </td>
                                                            {scaleCodes.map((scaleCode) => (
                                                                <td
                                                                    key={`${scaleCode}-${pageIndex}-${row.indikator.id}`}
                                                                    className="h-8 border border-black px-1 py-1 text-center align-middle print:h-7"
                                                                >
                                                                    <span className="inline-block text-lg font-semibold leading-none text-slate-900">
                                                                        {selectedCode === scaleCode ? '✓' : ''}
                                                                    </span>
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>

                                    {pageIndex === pages.length - 1 && (
                                        <>
                                            {(raport.catatan_wali_kelas || raport.catatan_kepala_sekolah) && (
                                                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                                    {raport.catatan_wali_kelas && (
                                                        <div className="rounded-lg border border-slate-300 p-3">
                                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                                Catatan Wali Kelas
                                                            </p>
                                                            <p className="mt-1 text-sm text-slate-800">
                                                                {raport.catatan_wali_kelas}
                                                            </p>
                                                        </div>
                                                    )}
                                                    {raport.catatan_kepala_sekolah && (
                                                        <div className="rounded-lg border border-slate-300 p-3">
                                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                                Catatan Kepala Sekolah
                                                            </p>
                                                            <p className="mt-1 text-sm text-slate-800">
                                                                {raport.catatan_kepala_sekolah}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {(!isHybrid || narrativeSections.length === 0) && (
                                                <div className="mt-8 grid grid-cols-2 gap-10 text-xs text-slate-700">
                                                    <div className="text-center">
                                                        <p>Wali Kelas</p>
                                                        <div className="h-14" />
                                                        <p>(.................................)</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <p>Kepala Sekolah</p>
                                                        <div className="h-14" />
                                                        <p>(.................................)</p>
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </section>
                            ))}

                            {isHybrid && narrativeSections.length > 0 && (
                                <section className="mt-4 px-1 print:mt-2 print:px-4">
                                    {pages.length === 0 && (
                                        <div className="mb-3 text-center">
                                            {printSetting.show_logo && (
                                                <img
                                                    src={printLogoUrl}
                                                    alt="Logo Sekolah"
                                                    className="mx-auto h-12 w-12 object-contain"
                                                />
                                            )}
                                            <h2 className="mt-2 text-xl font-bold uppercase tracking-wide">
                                                {narrativeTitle}
                                            </h2>
                                            <p className="text-sm font-semibold">Tahun Ajaran {raport.tahun_ajaran?.nama ?? '-'}</p>
                                        </div>
                                    )}

                                    {narrativeSections.map((section) => (
                                        <div key={`hybrid-naratif-${section.title}`} className="print-narative-table border border-black">
                                            <div className="border-b border-black px-3 py-1 text-sm font-bold uppercase">
                                                {titleCase(section.title)}
                                            </div>
                                            <p className="whitespace-pre-line px-3 py-2 text-justify text-sm leading-6">
                                                {section.paragraph}
                                            </p>
                                        </div>
                                    ))}

                                    <div className="mt-8 grid grid-cols-2 gap-10 text-xs text-slate-700">
                                        <div className="text-center">
                                            <p>Wali Kelas</p>
                                            <div className="h-14" />
                                            <p>(.................................)</p>
                                        </div>
                                        <div className="text-center">
                                            <p>Kepala Sekolah</p>
                                            <div className="h-14" />
                                            <p>(.................................)</p>
                                        </div>
                                    </div>
                                </section>
                            )}
                        </>
                    )}
                    </div>
                </div>
            </div>
        </>
    );
}
