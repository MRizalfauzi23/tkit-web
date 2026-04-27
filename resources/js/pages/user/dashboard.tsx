import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BadgeCheck, BellRing, Check, CheckCircle2, ChevronsUpDown, CircleDot, Copy, CreditCard, FileCheck2, FileText, Hourglass, Loader2, MessageCircleMore } from 'lucide-react';
import { UserMenuContent } from '@/components/user-menu-content';
import { UserInfo } from '@/components/user-info';
import { FcmBootstrap } from '@/components/fcm-bootstrap';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';

type SnapResult = {
    order_id: string;
    snap_token: string;
    redirect_url: string | null;
    client_key: string;
    merchant_id: string;
    is_production: boolean;
};

type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};

type ApiResponseWithMeta<T> = ApiResponse<T> & {
    meta?: {
        current_page?: number;
        last_page?: number;
        per_page?: number;
        total?: number;
    };
};

type PaymentHistoryItem = {
    id: number;
    kode_pembayaran: string;
    order_id: string | null;
    nominal_tagihan: number;
    nominal_bayar: number | null;
    status_pembayaran: 'pending' | 'menunggu_verifikasi' | 'lunas' | 'ditolak';
    gateway_transaction_status: string | null;
    metode_pembayaran: string | null;
    tanggal_bayar: string | null;
    created_at: string | null;
    jenis_pembayaran?: {
        kode?: string | null;
        nama?: string | null;
    };
};

type InboxNotificationItem = {
    id: string;
    title: string;
    body: string;
    category: string;
    url: string;
    is_read: boolean;
    read_at: string | null;
    created_at: string | null;
};

type SnapWindow = Window & {
    snap?: {
        pay: (
            token: string,
            options?: {
                onSuccess?: (result: unknown) => void;
                onPending?: (result: unknown) => void;
                onError?: (result: unknown) => void;
                onClose?: () => void;
            },
        ) => void;
    };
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

function paymentLabel(status: string): string {
    if (status === 'sudah_bayar') return 'Sudah Bayar';
    if (status === 'gagal') return 'Gagal';
    return 'Belum Bayar';
}

function paymentTone(status: string): 'warning' | 'success' | 'danger' {
    if (status === 'sudah_bayar') return 'success';
    if (status === 'gagal') return 'danger';
    return 'warning';
}

function selectionLabel(status: string): string {
    if (status === 'submit') return 'Submit';
    if (status === 'verifikasi') return 'Verifikasi';
    if (status === 'lulus') return 'Lulus';
    if (status === 'tidak_lulus') return 'Tidak Lulus';
    return 'Draft';
}

function statusStyle(tone: 'warning' | 'success' | 'neutral' | 'danger') {
    if (tone === 'warning') return 'bg-amber-100 text-amber-700';
    if (tone === 'success') return 'bg-emerald-100 text-emerald-700';
    if (tone === 'danger') return 'bg-rose-100 text-rose-700';
    return 'bg-slate-100 text-slate-700';
}

function stepCardStyle(index: number, activeStep: number) {
    if (index === activeStep) return 'border-emerald-200 bg-emerald-50/50';
    return 'border-slate-200 bg-white';
}

function paymentHistoryStatusLabel(status: PaymentHistoryItem['status_pembayaran']): string {
    if (status === 'lunas') return 'Lunas';
    if (status === 'menunggu_verifikasi') return 'Menunggu Verifikasi';
    if (status === 'ditolak') return 'Ditolak';
    return 'Pending';
}

function paymentHistoryStatusClass(status: PaymentHistoryItem['status_pembayaran']): string {
    if (status === 'lunas') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    if (status === 'menunggu_verifikasi') return 'border-sky-200 bg-sky-50 text-sky-700';
    if (status === 'ditolak') return 'border-rose-200 bg-rose-50 text-rose-700';
    return 'border-amber-200 bg-amber-50 text-amber-700';
}

function formatRelativeTime(value: string | null): string {
    if (!value) return '-';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';

    const diffMs = Date.now() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);

    if (diffMinutes < 1) return 'Baru saja';
    if (diffMinutes < 60) return `${diffMinutes} menit lalu`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} jam lalu`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays} hari lalu`;

    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

async function ensureSnapLoaded(clientKey: string, isProduction: boolean): Promise<void> {
    const win = window as SnapWindow;
    if (win.snap) {
        return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-midtrans-snap="true"]');
    if (existingScript) {
        await new Promise<void>((resolve, reject) => {
            existingScript.addEventListener('load', () => resolve(), { once: true });
            existingScript.addEventListener('error', () => reject(new Error('Gagal memuat Snap Midtrans.')), {
                once: true,
            });
        });

        return;
    }

    const script = document.createElement('script');
    script.src = isProduction
        ? 'https://app.midtrans.com/snap/snap.js'
        : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.setAttribute('data-midtrans-snap', 'true');
    script.async = true;

    await new Promise<void>((resolve, reject) => {
        script.addEventListener('load', () => resolve(), { once: true });
        script.addEventListener('error', () => reject(new Error('Gagal memuat script Snap Midtrans.')), {
            once: true,
        });
        document.head.appendChild(script);
    });
}

export default function UserDashboard() {
    const { auth, portalAccount, pendaftar, angket } = usePage().props as {
        auth: {
            user: {
                id: number;
                name: string;
                username?: string | null;
                email: string;
                avatar?: string | null;
            };
        };
        portalAccount?: {
            username?: string | null;
            password?: string | null;
        };
        pendaftar: {
            id: number;
            nomor_pendaftaran: string;
            nama_lengkap: string;
            status_pembayaran: 'belum_bayar' | 'sudah_bayar' | 'gagal';
            status_seleksi: 'draft' | 'submit' | 'verifikasi' | 'lulus' | 'tidak_lulus';
        };
        angket?: {
            status_angket: 'sedang_diisi' | 'belum_lengkap' | 'sudah_isi' | string;
            is_locked: boolean;
            submitted_at: string | null;
        } | null;
    };

    const username = portalAccount?.username ?? auth.user.username ?? '-';
    const password = portalAccount?.password ?? '-';
    const [copiedField, setCopiedField] = useState<'username' | 'password' | null>(null);
    const [isPaying, setIsPaying] = useState(false);
    const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([]);
    const [historyError, setHistoryError] = useState<string | null>(null);
    const [notificationLoading, setNotificationLoading] = useState(true);
    const [notifications, setNotifications] = useState<InboxNotificationItem[]>([]);
    const [notificationError, setNotificationError] = useState<string | null>(null);
    const [markingNotificationId, setMarkingNotificationId] = useState<string | null>(null);
    const [isMarkingAllNotifications, setIsMarkingAllNotifications] = useState(false);
    const softShadow = 'shadow-[0_0_2px_0_rgba(145,158,171,0.32),0_12px_24px_-8px_rgba(145,158,171,0.22)]';
    const currentPaymentLabel = paymentLabel(pendaftar.status_pembayaran);
    const currentSelectionLabel = selectionLabel(pendaftar.status_seleksi);
    const paymentStepTone = paymentTone(pendaftar.status_pembayaran);
    const hasSubmittedAngket = Boolean(angket?.is_locked || angket?.status_angket === 'sudah_isi');
    const canAccessAngket = pendaftar.status_pembayaran === 'sudah_bayar';
    const angketStatusLabel = hasSubmittedAngket
        ? 'Sudah Disubmit'
        : angket?.status_angket === 'sedang_diisi'
          ? 'Sedang Diisi'
          : angket?.status_angket === 'belum_lengkap'
            ? 'Perlu Dilengkapi'
            : pendaftar.status_pembayaran === 'sudah_bayar'
              ? 'Siap Diisi'
              : 'Menunggu Pembayaran';
    const angketTone: 'success' | 'warning' | 'neutral' =
        hasSubmittedAngket
            ? 'success'
            : angket?.status_angket === 'belum_lengkap'
              ? 'warning'
              : pendaftar.status_pembayaran === 'sudah_bayar'
                ? 'success'
                : 'neutral';
    const activeStep = hasSubmittedAngket ? 2 : pendaftar.status_pembayaran === 'sudah_bayar' ? 1 : 0;
    const steps = [
        {
            title: 'Pembayaran',
            description: 'Selesaikan pembayaran biaya pendaftaran agar proses verifikasi dapat dilanjutkan.',
            status: currentPaymentLabel,
            icon: CreditCard,
            action: pendaftar.status_pembayaran === 'sudah_bayar' ? 'Sudah Dibayar' : 'Bayar Sekarang',
            tone: paymentStepTone,
            href: '#',
        },
        {
            title: 'Isi Angket',
            description: 'Lengkapi data diri dan formulir angket agar proses bisa lanjut ke tahap seleksi.',
            status: angketStatusLabel,
            icon: FileText,
            action: hasSubmittedAngket ? 'Lihat Angket' : 'Isi Angket',
            tone: angketTone,
            href: '/user/angket',
        },
        {
            title: 'Pengumuman',
            description: 'Hasil seleksi akan ditampilkan di dashboard dan pemberitahuan resmi sekolah.',
            status: currentSelectionLabel,
            icon: Hourglass,
            action: 'Lihat Detail',
            tone: pendaftar.status_seleksi === 'lulus' ? 'success' : pendaftar.status_seleksi === 'tidak_lulus' ? 'danger' : 'neutral',
            href: '#',
        },
    ] as const;
    const unreadCount = notifications.filter((item) => !item.is_read).length;

    const loadPaymentHistory = async () => {
        setHistoryLoading(true);
        setHistoryError(null);

        try {
            const response = await fetch('/api/v1/ppdb/payments/history?per_page=8', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponseWithMeta<PaymentHistoryItem[]> | { message?: string };

            if (!response.ok || !('success' in payload) || payload.success !== true) {
                const message =
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal memuat riwayat pembayaran.';
                throw new Error(message);
            }

            setPaymentHistory(payload.data);
        } catch (error) {
            setHistoryError(error instanceof Error ? error.message : 'Gagal memuat riwayat pembayaran.');
        } finally {
            setHistoryLoading(false);
        }
    };

    const loadNotifications = async () => {
        setNotificationLoading(true);
        setNotificationError(null);

        try {
            const response = await fetch('/api/v1/notifications/inbox?per_page=8', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponseWithMeta<InboxNotificationItem[]> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                const message =
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal memuat notifikasi.';
                throw new Error(message);
            }

            setNotifications(payload.data);
        } catch (error) {
            setNotificationError(error instanceof Error ? error.message : 'Gagal memuat notifikasi.');
        } finally {
            setNotificationLoading(false);
        }
    };

    useEffect(() => {
        void loadPaymentHistory();
        void loadNotifications();
    }, []);

    const markNotificationAsRead = async (notificationId: string): Promise<void> => {
        if (markingNotificationId || !notificationId) {
            return;
        }

        setMarkingNotificationId(notificationId);

        try {
            const response = await fetch(`/api/v1/notifications/inbox/${notificationId}/read`, {
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponse<{ id: string; read_at: string | null }> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal menandai notifikasi dibaca.',
                );
            }

            setNotifications((prev) =>
                prev.map((item) =>
                    item.id === notificationId
                        ? { ...item, is_read: true, read_at: payload.data.read_at }
                        : item,
                ),
            );
        } catch {
            // no-op
        } finally {
            setMarkingNotificationId(null);
        }
    };

    const markAllNotificationsAsRead = async (): Promise<void> => {
        if (isMarkingAllNotifications) {
            return;
        }

        setIsMarkingAllNotifications(true);

        try {
            const response = await fetch('/api/v1/notifications/inbox/read-all', {
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponse<{ affected: number }> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal menandai semua notifikasi dibaca.',
                );
            }

            const readAt = new Date().toISOString();
            setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true, read_at: readAt })));
        } catch {
            // no-op
        } finally {
            setIsMarkingAllNotifications(false);
        }
    };

    const copyText = async (field: 'username' | 'password', value: string) => {
        if (!value || value === '-') return;

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(value);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = value;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.focus();
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }

            setCopiedField(field);
            window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1400);
        } catch {
            setCopiedField(null);
        }
    };

    const handlePayNow = async () => {
        if (isPaying) {
            return;
        }

        setPaymentMessage(null);
        setIsPaying(true);

        try {
            const response = await fetch('/api/v1/ppdb/payments/midtrans/snap', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
                body: JSON.stringify({}),
            });

            const payload = (await response.json()) as ApiResponse<SnapResult> | { message?: string };

            if (!response.ok || !('success' in payload) || payload.success !== true) {
                const message =
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal membuat transaksi Midtrans.';
                throw new Error(message);
            }

            await ensureSnapLoaded(payload.data.client_key, payload.data.is_production);

            const win = window as SnapWindow;
            if (!win.snap) {
                throw new Error('Snap Midtrans belum tersedia di browser.');
            }

            win.snap.pay(payload.data.snap_token, {
                onSuccess: () => {
                    setPaymentMessage('Pembayaran berhasil. Status akan diperbarui otomatis.');
                    window.location.reload();
                },
                onPending: () => {
                    setPaymentMessage('Pembayaran masih pending. Silakan selesaikan sesuai instruksi Midtrans.');
                    window.location.reload();
                },
                onError: () => {
                    setPaymentMessage('Pembayaran gagal diproses Midtrans. Silakan coba lagi.');
                },
                onClose: () => {
                    setPaymentMessage('Popup pembayaran ditutup sebelum transaksi selesai.');
                },
            });
        } catch (error) {
            setPaymentMessage(error instanceof Error ? error.message : 'Terjadi kesalahan saat membuka pembayaran.');
        } finally {
            setIsPaying(false);
        }
    };

    return (
        <>
            <Head title="Dashboard Pendaftar" />
            <FcmBootstrap />

            <div className="min-h-screen bg-slate-50 text-slate-900">
                <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
                    <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-3 sm:h-18 sm:gap-3 sm:px-6">
                        <div className="inline-flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold tracking-tight text-slate-900 sm:text-lg">
                            <img src="/images/sdit.png" alt="Logo TKIT Al-Multazam" className="h-9 w-9 rounded-md object-contain" />
                            <span className="truncate">TKIT Al-Multazam</span>
                        </div>

                        <div className="ml-auto flex shrink-0 items-center gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-auto gap-2 rounded-xl border-slate-200 px-1.5 py-1.5 [&>div]:hidden sm:px-2 sm:[&>div]:grid"
                                    >
                                        <UserInfo user={auth.user} />
                                      
                                        <ChevronsUpDown className="size-4 text-slate-500" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56 rounded-lg" align="end">
                                    <UserMenuContent user={auth.user} />
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
                    <div className="grid grid-cols-12 gap-4 sm:gap-6">
                        <motion.section
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                            className="col-span-12 px-1 py-2"
                        >
                            <div className="flex flex-col items-center text-center">
                                <img src="/images/sdit.png" alt="Logo TKIT Al-Multazam" className="h-16 w-16 object-contain sm:h-20 sm:w-20" />
                                <h1 className="mt-3 text-xl font-semibold text-slate-900 sm:text-2xl">Selamat datang, {auth.user.name}</h1>
                                <p className="mt-2 text-sm text-slate-600 sm:text-base">Lanjutkan proses pendaftaran anda</p>
                            </div>
                        </motion.section>

                        <section className="col-span-12">
                            <Card className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${softShadow}`}>
                                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-blue-500 to-cyan-400" />
                                {/* <CardHeader className="pb-2">
                                    <CardTitle className="text-lg font-semibold text-slate-900">Dashboard Pendaftar</CardTitle>
                                </CardHeader> */}
                                <CardContent className="space-y-6">
                                    <div className="space-y-3 text-sm text-slate-700">
                                        <h3 className="text-base font-semibold text-slate-900">Informasi Pendaftaran</h3>
                                        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
                                            <div>
                                                <p className="text-sm leading-relaxed text-slate-700">
                                                    Gunakan akun pendaftaran ini untuk memantau proses PPDB, melanjutkan pembayaran, dan mengisi angket
                                                    sampai tahap pengumuman.
                                                </p>
                                                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                                    Simpan username dan password dengan baik. Jika ada kendala login, silakan hubungi panitia PPDB.
                                                </p>
                                            </div>
                                            <div className="grid gap-3">
                                                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Username</p>
                                                    <div className="mt-2 flex items-center justify-between gap-2">
                                                        <p className="truncate text-sm font-semibold tracking-tight text-slate-900">{username}</p>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 rounded-lg border-slate-300 px-2.5"
                                                            onClick={() => copyText('username', username)}
                                                        >
                                                            {copiedField === 'username' ? (
                                                                <Check className="h-4 w-4 text-emerald-600" />
                                                            ) : (
                                                                <Copy className="h-4 w-4 text-slate-600" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                </div>
                                                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Password</p>
                                                    <div className="mt-2 flex items-center justify-between gap-2">
                                                        <p className="truncate text-sm font-semibold tracking-tight text-slate-900">{password}</p>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 rounded-lg border-slate-300 px-2.5"
                                                            onClick={() => copyText('password', password)}
                                                        >
                                                            {copiedField === 'password' ? (
                                                                <Check className="h-4 w-4 text-emerald-600" />
                                                            ) : (
                                                                <Copy className="h-4 w-4 text-slate-600" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator className="bg-slate-200" />

                                    <div className="space-y-4">
                                        <h3 className="text-base font-semibold text-slate-900">Timeline Pendaftaran</h3>
                                        {paymentMessage && (
                                            <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-700">
                                                {paymentMessage}
                                            </div>
                                        )}
                                        <div className="flex flex-col gap-4 md:flex-row md:gap-0">
                                            {steps.map((step, index) => (
                                                <div key={step.title} className="flex w-full flex-col items-start md:flex-row">
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 12 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ duration: 0.35, delay: index * 0.08, ease: 'easeOut' }}
                                                        className={`w-full rounded-xl border p-3.5 sm:p-4 ${stepCardStyle(index, activeStep)}`}
                                                    >
                                                        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                                            <div className="flex min-w-0 items-center gap-2">
                                                                <div className="rounded-lg bg-white p-2">
                                                                    <step.icon className="h-4 w-4 text-slate-700" />
                                                                </div>
                                                                <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
                                                            </div>
                                                            <span
                                                                className={`self-start rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap sm:self-auto ${statusStyle(step.tone)}`}
                                                            >
                                                                {step.status}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-slate-600 sm:min-h-12">{step.description}</p>
                                                        {index === 1 && hasSubmittedAngket && (
                                                            <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                                                                <span>Pengisian angket berhasil disubmit dan sudah terkunci.</span>
                                                            </div>
                                                        )}
                                                        {index === 0 ? (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                className="mt-3 w-full rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 sm:w-auto"
                                                                onClick={() => void handlePayNow()}
                                                                disabled={isPaying || pendaftar.status_pembayaran === 'sudah_bayar'}
                                                            >
                                                                {isPaying && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
                                                                {step.action}
                                                            </Button>
                                                        ) : index === 1 && !canAccessAngket ? (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                className="mt-3 w-full rounded-lg bg-slate-300 text-slate-600 hover:bg-slate-300 sm:w-auto"
                                                                disabled
                                                            >
                                                                Bayar Dulu untuk Isi Angket
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                asChild
                                                                size="sm"
                                                                className={`mt-3 w-full rounded-lg sm:w-auto ${
                                                                    index === activeStep || (index === 1 && hasSubmittedAngket)
                                                                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                                        : 'bg-slate-900 text-white hover:bg-slate-800'
                                                                }`}
                                                            >
                                                                <Link href={step.href}>{step.action}</Link>
                                                            </Button>
                                                        )}
                                                    </motion.div>
                                                    {index < steps.length - 1 && (
                                                        <div className="mt-3 w-full px-1 md:mt-0 md:flex md:w-auto md:justify-center md:px-3">
                                                            <Separator className="h-px w-full bg-slate-200 md:hidden" />
                                                            <Separator className="mt-9 hidden w-10 bg-slate-300 md:block" />
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <Separator className="bg-slate-200" />

                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        <div className="rounded-2xl border border-violet-100 bg-violet-50 p-4">
                                            <div className="mb-3 flex items-center justify-between gap-2">
                                                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                                                    <BellRing className="h-5 w-5 text-violet-600" />
                                                    Riwayat Notifikasi
                                                </h3>
                                                <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-700">
                                                    {unreadCount} belum dibaca
                                                </span>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-8 rounded-lg border-violet-200 text-violet-700 hover:bg-violet-100"
                                                        onClick={() => void loadNotifications()}
                                                        disabled={notificationLoading}
                                                    >
                                                        {notificationLoading && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
                                                        Refresh
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-8 rounded-lg border-violet-200 text-violet-700 hover:bg-violet-100"
                                                        onClick={() => void markAllNotificationsAsRead()}
                                                        disabled={isMarkingAllNotifications || unreadCount === 0}
                                                    >
                                                        {isMarkingAllNotifications && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
                                                        Tandai Semua Dibaca
                                                    </Button>
                                                </div>

                                                {notificationError && (
                                                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                                                        {notificationError}
                                                    </div>
                                                )}

                                                {notificationLoading ? (
                                                    <div className="rounded-lg border border-violet-100 bg-white px-3 py-4 text-xs text-slate-500">
                                                        Memuat notifikasi...
                                                    </div>
                                                ) : notifications.length === 0 ? (
                                                    <div className="rounded-lg border border-violet-100 bg-white px-3 py-4 text-xs text-slate-500">
                                                        Belum ada notifikasi.
                                                    </div>
                                                ) : (
                                                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                                                        {notifications.map((item) => (
                                                            <div
                                                                key={item.id}
                                                                className={`rounded-lg border px-3 py-2 ${
                                                                    item.is_read
                                                                        ? 'border-slate-200 bg-white'
                                                                        : 'border-violet-200 bg-violet-100/40'
                                                                }`}
                                                            >
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <p className="text-xs font-semibold text-slate-800">{item.title}</p>
                                                                    <span className="text-[10px] text-slate-500">
                                                                        {formatRelativeTime(item.created_at)}
                                                                    </span>
                                                                </div>
                                                                <p className="mt-1 text-xs text-slate-600">{item.body}</p>
                                                                <div className="mt-2 flex items-center gap-2">
                                                                    {!item.is_read && (
                                                                        <Button
                                                                            type="button"
                                                                            size="sm"
                                                                            variant="outline"
                                                                            className="h-7 rounded-md border-violet-200 px-2 text-[11px] text-violet-700"
                                                                            onClick={() => void markNotificationAsRead(item.id)}
                                                                            disabled={markingNotificationId === item.id}
                                                                        >
                                                                            {markingNotificationId === item.id && (
                                                                                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                                                                            )}
                                                                            Tandai Dibaca
                                                                        </Button>
                                                                    )}
                                                                    <Button
                                                                        asChild
                                                                        size="sm"
                                                                        className="h-7 rounded-md bg-violet-600 px-2 text-[11px] text-white hover:bg-violet-700"
                                                                    >
                                                                        <Link href={item.url || '/user/dashboard'}>Buka</Link>
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                                            <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900">
                                                <MessageCircleMore className="h-5 w-5 text-emerald-600" />
                                                Grup WhatsApp Orang Tua
                                            </h3>
                                            <div className="space-y-4 text-sm text-slate-700">
                                                <p>Grup digunakan untuk info jadwal, pengumuman, dan pendampingan proses PPDB.</p>
                                                <Button asChild className="rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                                                    <Link href="#">Gabung Grup</Link>
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
                                            <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900">
                                                <FileCheck2 className="h-5 w-5 text-sky-600" />
                                                E-Raport Siswa
                                            </h3>
                                            <div className="space-y-4 text-sm text-slate-700">
                                                <p>Lihat raport semester yang sudah dipublish oleh sekolah.</p>
                                                <Button asChild className="rounded-lg bg-sky-600 text-white hover:bg-sky-700">
                                                    <Link href="/user/raport">Lihat E-Raport</Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}
