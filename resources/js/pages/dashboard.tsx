import { Head, usePage } from '@inertiajs/react';
import {
    CreditCard,
    FileCheck2,
    UserRoundPlus,
    UsersRound,
} from 'lucide-react';
import { dashboard } from '@/routes';

const statusClassName: Record<string, string> = {
    success: 'border-emerald-500 bg-emerald-100',
    info: 'border-sky-500 bg-sky-100',
    warning: 'border-amber-500 bg-amber-100',
};

const toneClassMap: Record<string, string> = {
    sky: 'bg-sky-100 text-sky-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    indigo: 'bg-indigo-100 text-indigo-700',
};

const progressToneMap: Record<string, string> = {
    sky: 'bg-sky-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    indigo: 'bg-indigo-500',
};

const iconByTone = {
    sky: UserRoundPlus,
    emerald: FileCheck2,
    amber: CreditCard,
    indigo: UsersRound,
} as const;

type DashboardPageProps = {
    activePeriod?: string;
    totalPendaftar?: number;
    quickStats?: Array<{
        title: string;
        value: string;
        trend: string;
        tone: keyof typeof iconByTone;
    }>;
    phaseProgress?: Array<{
        title: string;
        progress: number;
        tone: keyof typeof iconByTone;
    }>;
    recentActivities?: Array<{
        time: string | null;
        title: string;
        detail: string;
        status: 'success' | 'warning' | 'info';
    }>;
    selectionSummary?: {
        draft: number;
        submit: number;
        verifikasi: number;
        lulus: number;
        tidak_lulus: number;
    };
};

export default function Dashboard() {
    const {
        activePeriod = 'Belum ada periode aktif',
        totalPendaftar = 0,
        quickStats = [],
        phaseProgress = [],
        recentActivities = [],
        selectionSummary = {
            draft: 0,
            submit: 0,
            verifikasi: 0,
            lulus: 0,
            tidak_lulus: 0,
        },
    } = usePage<DashboardPageProps>().props;

    const selectionRows = [
        {
            label: 'Draft',
            count: selectionSummary.draft,
            tone: 'bg-slate-100 text-slate-700',
        },
        {
            label: 'Submit',
            count: selectionSummary.submit,
            tone: 'bg-sky-100 text-sky-700',
        },
        {
            label: 'Verifikasi',
            count: selectionSummary.verifikasi,
            tone: 'bg-amber-100 text-amber-700',
        },
        {
            label: 'Lulus',
            count: selectionSummary.lulus,
            tone: 'bg-emerald-100 text-emerald-700',
        },
        {
            label: 'Tidak Lulus',
            count: selectionSummary.tidak_lulus,
            tone: 'bg-rose-100 text-rose-700',
        },
    ];

    return (
        <>
            <Head title="Dashboard Admin" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
               
        

                <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {quickStats.map((item) => (
                        <article key={item.title} className="admin-card p-5">
                            {(() => {
                                const StatIcon = iconByTone[item.tone] ?? UsersRound;

                                return (
                                    <>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-sm text-slate-500">
                                                    {item.title}
                                                </p>
                                                <p className="mt-2 text-2xl font-semibold text-slate-900">
                                                    {item.value}
                                                </p>
                                            </div>
                                            <div
                                                className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneClassMap[item.tone] ?? toneClassMap.sky}`}
                                            >
                                                <StatIcon className="h-5 w-5" />
                                            </div>
                                        </div>
                                        <p className={`mt-3 text-xs font-medium ${item.trend.startsWith('-') ? 'text-rose-600' : 'text-emerald-600'}`}>
                                            {item.trend} dari minggu lalu
                                        </p>
                                    </>
                                );
                            })()}
                        </article>
                    ))}
                </section>

                <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <article className="admin-card xl:col-span-8">
                        <div className="border-b border-slate-200/80 px-5 py-4">
                            <h2 className="text-base font-semibold text-slate-900">
                                Tahapan PPDB
                            </h2>
                            <p className="text-sm text-slate-500">
                                Progress tiap fase untuk gelombang aktif
                            </p>
                        </div>
                        <div className="space-y-4 p-5">
                            {phaseProgress.map((phase) => (
                                <div
                                    key={phase.title}
                                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                                >
                                    <div className="mb-2 flex items-center justify-between">
                                        <p className="text-sm font-semibold text-slate-800">
                                            {phase.title}
                                        </p>
                                        <span className="text-xs font-medium text-slate-700">
                                            {phase.progress}%
                                        </span>
                                    </div>
                                    <div className="h-2 rounded-full bg-slate-200">
                                        <div
                                            className={`h-2 rounded-full ${progressToneMap[phase.tone] ?? progressToneMap.sky}`}
                                            style={{
                                                width: `${Math.max(0, Math.min(100, phase.progress))}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>

                    <article className="admin-card xl:col-span-4">
                        <div className="border-b border-slate-200/80 px-5 py-4">
                            <h2 className="text-base font-semibold text-slate-900">
                                Aktivitas Terbaru
                            </h2>
                            <p className="text-sm text-slate-500">
                                Timeline tindakan admin
                            </p>
                        </div>
                        <div className="space-y-5 p-5">
                            {recentActivities.length === 0 && (
                                <p className="text-sm text-slate-500">
                                    Belum ada aktivitas terbaru pada periode ini.
                                </p>
                            )}
                            {recentActivities.map((activity, index) => (
                                <div key={`${activity.title}-${index}`} className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <span
                                            className={`h-3 w-3 rounded-full border-2 ${statusClassName[activity.status] ?? statusClassName.info}`}
                                        />
                                        {index < recentActivities.length - 1 && (
                                            <span className="mt-1 h-full w-px bg-slate-200" />
                                        )}
                                    </div>
                                    <div className="-mt-1 flex-1 pb-1">
                                        <p className="text-xs font-medium text-slate-400">
                                            {activity.time ?? '-'}
                                        </p>
                                        <p className="text-sm font-semibold text-slate-800">
                                            {activity.title}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {activity.detail}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>
                </section>

                <section className="admin-card overflow-hidden">
                    <div className="border-b border-slate-200/80 px-5 py-4">
                        <h2 className="text-base font-semibold text-slate-900">
                            Ringkasan Status Seleksi
                        </h2>
                        <p className="text-sm text-slate-500">
                            Distribusi pendaftar berdasarkan status seleksi terbaru
                        </p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Jumlah</th>
                                    <th className="px-5 py-3">Persentase</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectionRows.map((row) => (
                                    <tr
                                        key={row.label}
                                        className="border-t border-slate-200/70"
                                    >
                                        <td className="px-5 py-4 text-slate-700">
                                            {row.label}
                                        </td>
                                        <td className="px-5 py-4 text-slate-700">
                                            {row.count.toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${row.tone}`}
                                            >
                                                {totalPendaftar > 0
                                                    ? `${((row.count / totalPendaftar) * 100).toFixed(1)}%`
                                                    : '0.0%'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
    ],
});
