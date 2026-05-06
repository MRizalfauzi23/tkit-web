import { Head, Link } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';

type Props = {
    sessionId: number;
    backStatus?: string;
    currentTeam?: { slug: string } | null;
};

type AngketAnswerItem = {
    id: number;
    pertanyaan_kode?: string | null;
    pertanyaan_label?: string | null;
    tipe_pertanyaan?: string | null;
    jawaban_value?: string | null;
    jawaban_json?: unknown;
    followup_value?: string | null;
};

type AngketSessionDetail = {
    session: {
        id: number;
        status_angket: string;
        submitted_at?: string | null;
        pendaftar?: {
            nomor_pendaftaran?: string | null;
            nama_lengkap?: string | null;
        } | null;
        form?: {
            nama_form?: string | null;
        } | null;
    };
    jawabans: AngketAnswerItem[];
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

function formatAnswerValue(value?: string | null, jsonValue?: unknown): string {
    if (Array.isArray(jsonValue)) {
        return jsonValue.length > 0 ? jsonValue.map((item) => String(item)).join(', ') : '-';
    }

    if (jsonValue !== null && typeof jsonValue === 'object') {
        return JSON.stringify(jsonValue);
    }

    if (typeof jsonValue === 'string' && jsonValue.trim() !== '') {
        return jsonValue;
    }

    if (typeof value === 'string' && value.trim() !== '') {
        return value;
    }

    return '-';
}

export default function PrsDataAngketDetail(props: Props) {
    const [loading, setLoading] = useState(true);
    const [detail, setDetail] = useState<AngketSessionDetail | null>(null);

    const backStatus = props.backStatus ?? 'sudah_lengkap';
    const backUrl = props.currentTeam
        ? `/${props.currentTeam.slug}/prs/data-angket?status=${encodeURIComponent(backStatus)}`
        : `/prs/data-angket?status=${encodeURIComponent(backStatus)}`;

    const loadDetail = useCallback(async (): Promise<void> => {
        setLoading(true);
        try {
            const result = await requestApi<AngketSessionDetail>(`/api/v1/prs/data-angket/${props.sessionId}`);
            setDetail(result.data);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat detail jawaban.');
        } finally {
            setLoading(false);
        }
    }, [props.sessionId]);

    useEffect(() => {
        void loadDetail();
    }, [loadDetail]);

    return (
        <>
            <Head title="Detail Jawaban Angket" />

            <div className="flex flex-1 flex-col gap-4 px-4 py-5 md:px-6">
                <div className="admin-card p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-xl font-semibold text-slate-900">Detail Jawaban Angket</h1>
                            <p className="mt-1 text-sm text-slate-600">
                                {detail?.session.pendaftar?.nama_lengkap ?? '-'} ({detail?.session.pendaftar?.nomor_pendaftaran ?? '-'})
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                                Form: {detail?.session.form?.nama_form ?? '-'} | Submit: {formatDateTime(detail?.session.submitted_at)}
                            </p>
                        </div>
                        <Button asChild variant="outline">
                            <Link href={backUrl} prefetch>
                                Kembali ke Data Angket
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50">
                                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                                    <th className="px-3 py-3">No</th>
                                    <th className="px-3 py-3">Pertanyaan</th>
                                    <th className="px-3 py-3">Jawaban</th>
                                    <th className="px-3 py-3">Penjelasan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {loading ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={4}>
                                            Memuat detail jawaban...
                                        </td>
                                    </tr>
                                ) : !detail || detail.jawabans.length === 0 ? (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan={4}>
                                            Belum ada jawaban tersimpan.
                                        </td>
                                    </tr>
                                ) : (
                                    detail.jawabans.map((jawaban, index) => (
                                        <tr key={jawaban.id}>
                                            <td className="px-3 py-3 text-slate-700">{index + 1}</td>
                                            <td className="px-3 py-3 text-slate-700">
                                                <p className="font-medium text-slate-800">
                                                    {jawaban.pertanyaan_label ?? '-'}
                                                </p>
                                                {jawaban.pertanyaan_kode?.trim() ? (
                                                    <p className="text-xs text-slate-500">
                                                        {jawaban.pertanyaan_kode}
                                                    </p>
                                                ) : null}
                                            </td>
                                            <td className="px-3 py-3 text-slate-700">
                                                {formatAnswerValue(jawaban.jawaban_value, jawaban.jawaban_json)}
                                            </td>
                                            <td className="px-3 py-3 text-slate-700">
                                                {jawaban.followup_value?.trim() ? jawaban.followup_value : '-'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}

PrsDataAngketDetail.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Data Angket',
            href: props.currentTeam
                ? `/${props.currentTeam.slug}/prs/data-angket?status=${encodeURIComponent(props.backStatus ?? 'sudah_lengkap')}`
                : `/prs/data-angket?status=${encodeURIComponent(props.backStatus ?? 'sudah_lengkap')}`,
        },
        {
            title: 'Detail Jawaban',
            href: props.currentTeam
                ? `/${props.currentTeam.slug}/prs/data-angket/${props.sessionId}`
                : `/prs/data-angket/${props.sessionId}`,
        },
    ],
});
