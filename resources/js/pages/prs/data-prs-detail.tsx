import { Head, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';

type Props = {
    pendaftarId: number;
    currentTeam?: { slug: string } | null;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

type DetailItem = Record<string, unknown>;

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;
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
        throw new Error('message' in payload && payload.message ? payload.message : 'Gagal memuat detail pendaftar.');
    }

    return payload as ApiEnvelope<T>;
}

function formatValue(value: unknown): string {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    if (typeof value === 'boolean') {
        return value ? 'Ya' : 'Tidak';
    }

    if (typeof value === 'object') {
        try {
            return JSON.stringify(value, null, 2);
        } catch {
            return String(value);
        }
    }

    return String(value);
}

export default function PrsDataPrsDetail({ pendaftarId, currentTeam }: Props) {
    const [detail, setDetail] = useState<DetailItem | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadDetail(): Promise<void> {
            setLoading(true);
            try {
                const result = await requestApi<DetailItem>(`/api/v1/master/pendaftars/${pendaftarId}`);
                setDetail(result.data);
            } catch (error) {
                toast.error(error instanceof Error ? error.message : 'Gagal memuat detail pendaftar.');
            } finally {
                setLoading(false);
            }
        }

        void loadDetail();
    }, [pendaftarId]);

    const rows = useMemo(() => Object.entries(detail ?? {}), [detail]);

    const backUrl = currentTeam ? `/${currentTeam.slug}/prs/data-prs` : '/prs/data-prs';

    return (
        <>
            <Head title="PRS - Detail Pendaftar" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <section className="admin-card p-4 sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900">Detail Pendaftar</h1>
                            <p className="mt-1 text-sm text-slate-600">Menampilkan seluruh data pendaftar dari database.</p>
                        </div>

                        <Button
                            className="h-10 w-full rounded-md border-0 bg-slate-700 px-4 text-white hover:bg-slate-800 sm:w-auto"
                            onClick={() => router.visit(backUrl)}
                        >
                            <ArrowLeft className="mr-1 h-4 w-4" />
                            Kembali ke Data PRS
                        </Button>
                    </div>

                    {loading ? (
                        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                            Memuat detail...
                        </div>
                    ) : rows.length === 0 ? (
                        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                            Detail pendaftar tidak tersedia.
                        </div>
                    ) : (
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {rows.map(([key, value]) => (
                                <div key={key} className="rounded-lg border border-slate-200 p-3">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{key}</p>
                                    <pre className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-800">
                                        {formatValue(value)}
                                    </pre>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

PrsDataPrsDetail.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Data PRS',
            href: props.currentTeam ? `/${props.currentTeam.slug}/prs/data-prs` : '/prs/data-prs',
        },
        {
            title: 'Detail Pendaftar',
        },
    ],
});
