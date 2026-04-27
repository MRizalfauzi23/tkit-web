import { Head, Link, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { dashboard } from '@/routes';

type Props = {
    currentTeam?: { slug: string } | null;
};

const statusLabel: Record<string, string> = {
    sudah_lengkap: 'Sudah Lengkap',
    sudah_isi: 'Sudah Lengkap',
    belum_lengkap: 'Belum Mengisi',
    sedang_diisi: 'Sedang Mengisi',
};

type AngketSessionItem = {
    id: number;
    session_id?: number | null;
    status_angket: 'sudah_isi' | 'belum_lengkap' | 'sedang_diisi' | string;
    is_locked: boolean;
    started_at?: string | null;
    last_activity_at?: string | null;
    submitted_at?: string | null;
    updated_at?: string | null;
    pendaftar?: {
        id?: number | null;
        nomor_pendaftaran?: string | null;
        nama_lengkap?: string | null;
        no_hp_ayah?: string | null;
        no_hp_ibu?: string | null;
        prs_follow_up_note?: string | null;
        prs_follow_up_updated_at?: string | null;
    } | null;
    form?: {
        id?: number | null;
        nama_form?: string | null;
    } | null;
};

type PaginationState = {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

const defaultPagination: PaginationState = {
    currentPage: 1,
    lastPage: 1,
    perPage: 20,
    total: 0,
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

function statusTone(status: string): string {
    if (status === 'sudah_isi') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    if (status === 'sedang_diisi') return 'border-sky-200 bg-sky-50 text-sky-700';
    return 'border-amber-200 bg-amber-50 text-amber-700';
}

function formatDateTime(value?: string | null): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

function normalizePhoneForWhatsapp(phone?: string | null): string | null {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, '');
    if (digits === '') return null;
    if (digits.startsWith('62')) return digits;
    if (digits.startsWith('0')) return `62${digits.slice(1)}`;
    if (digits.startsWith('8')) return `62${digits}`;
    return digits;
}

function buildWhatsappUrl(phone?: string | null, message?: string): string | null {
    const normalized = normalizePhoneForWhatsapp(phone);
    if (!normalized) return null;
    const text = encodeURIComponent(message ?? 'Assalamu\'alaikum, mohon segera mengisi angket pendaftaran TKIT Al-Multazam.');
    return `https://wa.me/${normalized}?text=${text}`;
}

export default function PrsDataAngket() {
    const page = usePage<Props>();
    const teamPrefix = page.props.currentTeam ? `/${page.props.currentTeam.slug}` : '';
    const [items, setItems] = useState<AngketSessionItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [searchFilter, setSearchFilter] = useState('');
    const [pagination, setPagination] = useState<PaginationState>(defaultPagination);
    const [followUpDrafts, setFollowUpDrafts] = useState<Record<number, string>>({});
    const [savingFollowUpId, setSavingFollowUpId] = useState<number | null>(null);

    const searchParams = useMemo(
        () => new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search),
        [],
    );
    const status = searchParams.get('status') ?? '';
    const activeStatus = statusLabel[status] ?? 'Semua Status';
    const isSudahLengkapView = status === 'sudah_lengkap' || status === 'sudah_isi';
    const isBelumLengkapView = status === 'belum_lengkap';

    const loadSessions = useCallback(async (pageNumber: number = 1): Promise<void> => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                per_page: String(pagination.perPage),
                page: String(pageNumber),
            });

            if (status) params.set('status', status);
            if (searchFilter) params.set('search', searchFilter);

            const result = await requestApi<AngketSessionItem[]>(
                `/api/v1/prs/data-angket?${params.toString()}`,
            );
            setItems(result.data);
            setPagination((prev) => ({
                currentPage: Number(result.meta.current_page ?? pageNumber),
                lastPage: Number(result.meta.last_page ?? prev.lastPage),
                perPage: Number(result.meta.per_page ?? prev.perPage),
                total: Number(result.meta.total ?? prev.total),
            }));

            if (isBelumLengkapView) {
                setFollowUpDrafts((prev) => {
                    const next = { ...prev };
                    result.data.forEach((item) => {
                        const pendaftarId = item.pendaftar?.id ?? item.id;
                        if (!next[pendaftarId]) {
                            next[pendaftarId] = item.pendaftar?.prs_follow_up_note ?? '';
                        }
                    });
                    return next;
                });
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data angket.');
        } finally {
            setLoading(false);
        }
    }, [isBelumLengkapView, pagination.perPage, searchFilter, status]);

    useEffect(() => {
        void loadSessions(1);
    }, [loadSessions]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            const normalized = searchInput.trim();
            setSearchFilter((prev) => (prev === normalized ? prev : normalized));
        }, 350);

        return () => window.clearTimeout(timeoutId);
    }, [searchInput]);

    const updateFollowUpDraft = (pendaftarId: number, value: string): void => {
        setFollowUpDrafts((prev) => ({
            ...prev,
            [pendaftarId]: value,
        }));
    };

    const saveFollowUp = async (pendaftarId: number): Promise<void> => {
        const note = followUpDrafts[pendaftarId] ?? '';
        setSavingFollowUpId(pendaftarId);
        try {
            const result = await requestApi<{
                pendaftar_id: number;
                prs_follow_up_note?: string | null;
                prs_follow_up_updated_at?: string | null;
            }>(`/api/v1/prs/data-angket/follow-up/${pendaftarId}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    prs_follow_up_note: note,
                }),
            });

            setItems((prev) => prev.map((item) => {
                const id = item.pendaftar?.id ?? item.id;
                if (id !== pendaftarId) return item;

                return {
                    ...item,
                    pendaftar: {
                        ...item.pendaftar,
                        prs_follow_up_note: result.data.prs_follow_up_note ?? '',
                        prs_follow_up_updated_at: result.data.prs_follow_up_updated_at ?? null,
                    },
                };
            }));
            toast.success('Catatan follow up tersimpan.');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan follow up.');
        } finally {
            setSavingFollowUpId(null);
        }
    };

    const searchPlaceholder = isBelumLengkapView
        ? 'Cari nama siswa, no pendaftaran, no HP ayah/ibu...'
        : 'Cari nomor pendaftaran, nama siswa, atau form...';

    const tableColSpan = isBelumLengkapView ? 7 : isSudahLengkapView ? 6 : 5;

    return (
        <>
            <Head title="Data Angket PRS" />

            <div className="flex flex-1 flex-col gap-4 px-4 py-5 md:px-6">
                <div className="admin-card p-6">
                    <h1 className="text-xl font-semibold text-slate-900">Data Angket</h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Filter status aktif: {activeStatus}
                    </p>
                    {isBelumLengkapView && (
                        <p className="mt-1 text-sm text-amber-700">
                            Menampilkan pendaftar yang sudah bayar tetapi belum mulai mengisi angket.
                        </p>
                    )}

                    <div className="mt-4 flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                        <Search className="h-4 w-4 text-slate-400" />
                        <Input
                            value={searchInput}
                            onChange={(event) => setSearchInput(event.target.value)}
                            placeholder={searchPlaceholder}
                            className="h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
                        />
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50">
                                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                                    <th className="px-3 py-3">Siswa</th>
                                    <th className="px-3 py-3">Form</th>
                                    <th className="px-3 py-3">Status</th>
                                    {isBelumLengkapView ? (
                                        <>
                                            <th className="px-3 py-3">No HP Ayah</th>
                                            <th className="px-3 py-3">No HP Ibu</th>
                                            <th className="px-3 py-3">Follow Up</th>
                                            <th className="px-3 py-3">Aksi</th>
                                        </>
                                    ) : (
                                        <>
                                            <th className="px-3 py-3">Aktivitas Terakhir</th>
                                            <th className="px-3 py-3">Submit</th>
                                            {isSudahLengkapView && <th className="px-3 py-3">Aksi</th>}
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {loading ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={tableColSpan}>
                                            Memuat data...
                                        </td>
                                    </tr>
                                ) : items.length === 0 ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={tableColSpan}>
                                            Belum ada data angket untuk filter ini.
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item) => {
                                        const pendaftarId = item.pendaftar?.id ?? item.id;
                                        const ayahWa = buildWhatsappUrl(
                                            item.pendaftar?.no_hp_ayah,
                                            `Assalamu'alaikum Bapak/Ibu. Kami dari admin TKIT Al-Multazam menginformasikan bahwa angket ananda ${item.pendaftar?.nama_lengkap ?? '-'} belum diisi. Mohon bantuannya untuk segera mengisi angket.`,
                                        );
                                        const ibuWa = buildWhatsappUrl(
                                            item.pendaftar?.no_hp_ibu,
                                            `Assalamu'alaikum Bapak/Ibu. Kami dari admin TKIT Al-Multazam menginformasikan bahwa angket ananda ${item.pendaftar?.nama_lengkap ?? '-'} belum diisi. Mohon bantuannya untuk segera mengisi angket.`,
                                        );
                                        const followUpValue = followUpDrafts[pendaftarId] ?? item.pendaftar?.prs_follow_up_note ?? '';

                                        return (
                                            <tr key={`${item.status_angket}-${item.id}`}>
                                                <td className="px-3 py-3">
                                                    <p className="font-semibold text-slate-800">
                                                        {item.pendaftar?.nama_lengkap ?? '-'}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {item.pendaftar?.nomor_pendaftaran ?? '-'}
                                                    </p>
                                                </td>
                                                <td className="px-3 py-3 text-slate-700">
                                                    {item.form?.nama_form ?? '-'}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <span
                                                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusTone(item.status_angket)}`}
                                                    >
                                                        {statusLabel[item.status_angket] ?? item.status_angket}
                                                    </span>
                                                </td>

                                                {isBelumLengkapView ? (
                                                    <>
                                                        <td className="px-3 py-3 text-slate-700">
                                                            {item.pendaftar?.no_hp_ayah ?? '-'}
                                                        </td>
                                                        <td className="px-3 py-3 text-slate-700">
                                                            {item.pendaftar?.no_hp_ibu ?? '-'}
                                                        </td>
                                                        <td className="min-w-[300px] px-3 py-3">
                                                            <div className="flex items-center gap-2">
                                                                <Input
                                                                    value={followUpValue}
                                                                    onChange={(event) => updateFollowUpDraft(pendaftarId, event.target.value)}
                                                                    placeholder="Catatan tindak lanjut WA..."
                                                                    className="h-9"
                                                                />
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    disabled={savingFollowUpId === pendaftarId}
                                                                    onClick={() => void saveFollowUp(pendaftarId)}
                                                                >
                                                                    Simpan
                                                                </Button>
                                                            </div>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                Update: {formatDateTime(item.pendaftar?.prs_follow_up_updated_at)}
                                                            </p>
                                                        </td>
                                                        <td className="px-3 py-3">
                                                            <div className="flex flex-wrap gap-2">
                                                                <Button asChild size="sm" variant="outline" disabled={!ayahWa}>
                                                                    <a
                                                                        href={ayahWa ?? '#'}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                    >
                                                                        WA Ayah
                                                                    </a>
                                                                </Button>
                                                                <Button asChild size="sm" variant="outline" disabled={!ibuWa}>
                                                                    <a
                                                                        href={ibuWa ?? '#'}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                    >
                                                                        WA Ibu
                                                                    </a>
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </>
                                                ) : (
                                                    <>
                                                        <td className="px-3 py-3 text-slate-700">
                                                            {formatDateTime(item.last_activity_at ?? item.updated_at)}
                                                        </td>
                                                        <td className="px-3 py-3 text-slate-700">
                                                            {formatDateTime(item.submitted_at)}
                                                        </td>
                                                        {isSudahLengkapView && (
                                                            <td className="px-3 py-3">
                                                                {item.status_angket === 'sudah_isi' ? (
                                                                    <Button asChild type="button" size="sm" variant="outline">
                                                                        <Link
                                                                            href={`${teamPrefix}/prs/data-angket/${item.session_id ?? item.id}?status=${encodeURIComponent(status || 'sudah_lengkap')}`}
                                                                            prefetch
                                                                        >
                                                                            Detail
                                                                        </Link>
                                                                    </Button>
                                                                ) : (
                                                                    <span className="text-xs text-slate-400">-</span>
                                                                )}
                                                            </td>
                                                        )}
                                                    </>
                                                )}
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
                        <p>
                            Menampilkan {items.length} data dari total {pagination.total} sesi angket.
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={loading || pagination.currentPage <= 1}
                                onClick={() => void loadSessions(pagination.currentPage - 1)}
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
                                onClick={() => void loadSessions(pagination.currentPage + 1)}
                            >
                                Berikutnya
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

PrsDataAngket.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Data Angket',
            href: props.currentTeam
                ? `/${props.currentTeam.slug}/prs/data-angket`
                : '/prs/data-angket',
        },
    ],
});
