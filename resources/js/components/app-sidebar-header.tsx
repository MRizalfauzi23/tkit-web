import { Link, usePage } from '@inertiajs/react';
import { Bell, Download, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { UserMenuContent } from '@/components/user-menu-content';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useInitials } from '@/hooks/use-initials';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';
import type { User } from '@/types';

type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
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

type BeforeInstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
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

function formatRelativeTime(value: string | null): string {
    if (!value) return '-';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';

    const diffMs = Date.now() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);

    if (diffMinutes < 1) return 'Baru saja';
    if (diffMinutes < 60) return `${diffMinutes}m lalu`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}j lalu`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays}h lalu`;

    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const page = usePage<{ auth: { user: User } }>();
    const { auth } = page.props;
    const getInitials = useInitials();
    const [notificationLoading, setNotificationLoading] = useState(false);
    const [notifications, setNotifications] = useState<InboxNotificationItem[]>([]);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [markingNotificationId, setMarkingNotificationId] = useState<string | null>(null);
    const [isMarkingAll, setIsMarkingAll] = useState(false);
    const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isInstalling, setIsInstalling] = useState(false);

    const loadNotifications = async () => {
        setNotificationLoading(true);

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

            const payload = (await response.json()) as ApiResponse<InboxNotificationItem[]> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error();
            }

            setNotifications(payload.data);
        } catch {
            setNotifications([]);
        } finally {
            setNotificationLoading(false);
        }
    };

    useEffect(() => {
        void loadNotifications();
    }, []);

    useEffect(() => {
        if (notificationOpen) {
            void loadNotifications();
        }
    }, [notificationOpen]);

    useEffect(() => {
        const standalone = window.matchMedia('(display-mode: standalone)').matches
            || (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
        setIsInstalled(standalone);

        const onBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setInstallPromptEvent(event as BeforeInstallPromptEvent);
        };

        const onAppInstalled = () => {
            setIsInstalled(true);
            setInstallPromptEvent(null);
        };

        window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
        window.addEventListener('appinstalled', onAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
            window.removeEventListener('appinstalled', onAppInstalled);
        };
    }, []);

    const markNotificationAsRead = async (notificationId: string) => {
        if (!notificationId || markingNotificationId) {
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
                throw new Error();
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

    const markAllAsRead = async () => {
        if (isMarkingAll) {
            return;
        }

        setIsMarkingAll(true);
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
                throw new Error();
            }

            const readAt = new Date().toISOString();
            setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true, read_at: readAt })));
        } catch {
            // no-op
        } finally {
            setIsMarkingAll(false);
        }
    };

    const unreadCount = notifications.filter((item) => !item.is_read).length;

    const handleInstallClick = async () => {
        if (!installPromptEvent || isInstalling) {
            return;
        }

        setIsInstalling(true);
        try {
            await installPromptEvent.prompt();
            await installPromptEvent.userChoice;
        } finally {
            setIsInstalling(false);
            setInstallPromptEvent(null);
        }
    };

    return (
        <header className="flex h-20 shrink-0 items-center border-b border-slate-200/80 bg-white/90 px-6 backdrop-blur-sm transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-16 md:px-5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
                <SidebarTrigger className="-ml-1 h-9 w-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" />
                <div className="min-w-0">
                    {breadcrumbs.length > 0 && (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    )}
                    <p className="truncate text-xs text-slate-500">
                        Ringkasan aktivitas admin hari ini
                    </p>
                </div>
            </div>
            <div className="hidden items-center gap-2 md:flex">
                <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        type="text"
                        placeholder="Cari menu atau data..."
                        className="h-10 w-64 rounded-xl border-slate-200 bg-slate-50 pl-9"
                    />
                </div>
                {!isInstalled && installPromptEvent && (
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50"
                        onClick={() => void handleInstallClick()}
                        disabled={isInstalling}
                    >
                        <Download className="mr-1 h-4 w-4" />
                        {isInstalling ? 'Memproses...' : 'Install App'}
                    </Button>
                )}
                <DropdownMenu onOpenChange={setNotificationOpen}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative h-10 w-10 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                        >
                            <Bell className="h-4 w-4" />
                            {unreadCount > 0 && (
                                <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold text-white">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-96 p-0" align="end">
                        <div className="border-b border-slate-200 px-3 py-2">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-slate-900">Notifikasi Admin</p>
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                                    {unreadCount} belum dibaca
                                </span>
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-7 px-2 text-[11px]"
                                    onClick={() => void loadNotifications()}
                                    disabled={notificationLoading}
                                >
                                    Refresh
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-7 px-2 text-[11px]"
                                    onClick={() => void markAllAsRead()}
                                    disabled={isMarkingAll || unreadCount === 0}
                                >
                                    Tandai Semua
                                </Button>
                            </div>
                        </div>

                        <div className="max-h-96 overflow-y-auto p-2">
                            {notificationLoading ? (
                                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-500">
                                    Memuat notifikasi...
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-500">
                                    Belum ada notifikasi.
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {notifications.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`rounded-lg border px-3 py-2 ${
                                                item.is_read
                                                    ? 'border-slate-200 bg-white'
                                                    : 'border-sky-200 bg-sky-50'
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
                                                        className="h-6 px-2 text-[10px]"
                                                        onClick={() => void markNotificationAsRead(item.id)}
                                                        disabled={markingNotificationId === item.id}
                                                    >
                                                        Dibaca
                                                    </Button>
                                                )}
                                                <Button asChild size="sm" className="h-6 px-2 text-[10px]">
                                                    <Link href={item.url || '/'}>Buka</Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        className="ml-2 h-10 w-10 rounded-full p-1"
                    >
                        <Avatar className="h-8 w-8 overflow-hidden rounded-full">
                            <AvatarImage src={auth.user.avatar} alt={auth.user.name} />
                            <AvatarFallback className="rounded-lg bg-slate-200 text-slate-700">
                                {getInitials(auth.user.name)}
                            </AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                    <UserMenuContent user={auth.user} />
                </DropdownMenuContent>
            </DropdownMenu>
        </header>
    );
}
