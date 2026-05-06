import { Head, usePage } from '@inertiajs/react';
import {
    CreditCard,
    FileCheck2,
    UserRoundPlus,
    UsersRound,
} from 'lucide-react';
import { dashboard } from '@/routes';
import {
    Area,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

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
    recentActivities?: Array<{
        time: string | null;
        title: string;
        detail: string;
        status: 'success' | 'warning' | 'info';
    }>;
    lineCharts?: {
        pendaftar_baru: Array<{
            date: string;
            label: string;
            value: number;
        }>;
        pembayaran_masuk: Array<{
            date: string;
            label: string;
            value: number;
        }>;
    };
};

type LineDatum = {
    date: string;
    label: string;
    value: number;
};

function LineChartCard({
    title,
    subtitle,
    data,
    color,
    yFormatter,
}: {
    title: string;
    subtitle: string;
    data: LineDatum[];
    color: 'sky' | 'emerald';
    yFormatter: (value: number) => string;
}) {
    const gradientId = `line-gradient-${color}`;
    const lineColor = color === 'sky' ? '#0ea5e9' : '#10b981';
    const latestValue = data.at(-1)?.value ?? 0;

    return (
        <article className="admin-card">
            <div className="border-b border-slate-200/80 px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                        <p className="text-sm text-slate-500">{subtitle}</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-right">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Hari ini</p>
                        <p className="text-sm font-semibold text-slate-800">{yFormatter(latestValue)}</p>
                    </div>
                </div>
            </div>
            <div className="p-4">
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 12, right: 8, bottom: 8, left: 8 }}>
                            <defs>
                                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={lineColor} stopOpacity={0.28} />
                                    <stop offset="95%" stopColor={lineColor} stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="4 6" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                                dataKey="label"
                                tick={{ fill: '#64748b', fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                interval={6}
                            />
                            <YAxis
                                tickFormatter={yFormatter}
                                tick={{ fill: '#64748b', fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                width={64}
                                allowDecimals={false}
                            />
                            <Tooltip
                                cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)',
                                    color: '#0f172a',
                                    fontSize: '12px',
                                }}
                                formatter={(value: number) => [yFormatter(Number(value)), 'Nilai']}
                                labelFormatter={(label) => `Tanggal: ${label}`}
                            />
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke="none"
                                fill={`url(#${gradientId})`}
                            />
                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke={lineColor}
                                strokeWidth={2.8}
                                dot={{ r: 2.6, fill: '#ffffff', stroke: lineColor, strokeWidth: 1.7 }}
                                activeDot={{ r: 5, fill: lineColor, stroke: '#ffffff', strokeWidth: 2 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </article>
    );
}

export default function Dashboard() {
    const {
        activePeriod = 'Belum ada periode aktif',
        totalPendaftar = 0,
        quickStats = [],
        recentActivities = [],
        lineCharts = {
            pendaftar_baru: [],
            pembayaran_masuk: [],
        },
    } = usePage<DashboardPageProps>().props;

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

                <section className="grid grid-cols-1 gap-4">
                    <article className="admin-card">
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

                <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <LineChartCard
                        title="Tren Pendaftar Baru (30 Hari)"
                        subtitle="Jumlah pendaftar baru per hari"
                        data={lineCharts.pendaftar_baru}
                        color="sky"
                        yFormatter={(value) => value.toLocaleString('id-ID')}
                    />
                    <LineChartCard
                        title="Tren Pembayaran Masuk (30 Hari)"
                        subtitle="Akumulasi nominal pembayaran lunas per hari"
                        data={lineCharts.pembayaran_masuk}
                        color="emerald"
                        yFormatter={(value) => `Rp ${value.toLocaleString('id-ID')}`}
                    />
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
