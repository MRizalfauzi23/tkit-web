import { Link, usePage } from '@inertiajs/react';
import { useState, type CSSProperties } from 'react';
import {
    BellRing,
    BookOpenText,
    CalendarDays,
    ChevronDown,
    CircleUserRound,
    ClipboardList,
    FileText,
    FileSpreadsheet,
    HandCoins,
    Image,
    Images,
    KeyRound,
    LayoutGrid,
    Layers3,
    LockKeyhole,
    MonitorCog,
    NotebookTabs,
    RectangleEllipsis,
    ScrollText,
    School,
    ShieldEllipsis,
    WalletCards,
    Waypoints,
    Users,
} from 'lucide-react';
import { TeamSwitcher } from '@/components/team-switcher';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import { index as teamsIndex } from '@/routes/teams';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const page = usePage<{
        name: string;
        currentTeam?: { slug: string } | null;
        schoolProfile?: {
            app_name?: string | null;
            school_logo_url?: string | null;
        };
    }>();
    const { isCurrentUrl } = useCurrentUrl();
    const teamPrefix = page.props.currentTeam ? `/${page.props.currentTeam.slug}` : '';
    const dashboardUrl = page.props.currentTeam ? dashboard(page.props.currentTeam.slug) : '/';
    const toTeamPath = (path: string): string => `${teamPrefix}${path}`;
    const appName = page.props.schoolProfile?.app_name?.trim() || page.props.name || 'Aplikasi';
    const schoolLogoUrl = page.props.schoolProfile?.school_logo_url || '/images/sdit.png';

    const adminItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboardUrl,
            icon: LayoutGrid,
        },
    ];

    const masterPpdbItems: NavItem[] = [
        {
            title: 'Tahun Ajaran',
            href: toTeamPath('/master/tahun-ajaran'),
            icon: CalendarDays,
        },
        {
            title: 'Kelas',
            href: toTeamPath('/master/kelas'),
            icon: RectangleEllipsis,
        },
        {
            title: 'Rombel',
            href: toTeamPath('/master/rombel'),
            icon: Users,
        },
        {
            title: 'Jenis Pembayaran',
            href: toTeamPath('/master/jenis-pembayaran'),
            icon: WalletCards,
        },
        {
            title: 'Jenis Pendaftaran',
            href: toTeamPath('/master/jenis-pendaftaran'),
            icon: ClipboardList,
        },
        {
            title: 'Gelombang PPDB',
            href: toTeamPath('/master/gelombang-ppdb'),
            icon: Waypoints,
        },
        {
            title: 'Tahap',
            href: toTeamPath('/master/tahap'),
            icon: Layers3,
        },
        {
            title: 'Surat',
            href: toTeamPath('/master/surat'),
            icon: ScrollText,
        },
        {
            title: 'Biaya',
            href: toTeamPath('/master/biaya'),
            icon: HandCoins,
        },
    ];

    const masterAngketItems: NavItem[] = [
        {
            title: 'Form Angket',
            href: toTeamPath('/master/angket/forms'),
            icon: BookOpenText,
        },
        {
            title: 'Section Angket',
            href: toTeamPath('/master/angket/sections'),
            icon: NotebookTabs,
        },
        {
            title: 'Pertanyaan Angket',
            href: toTeamPath('/master/angket/pertanyaans'),
            icon: FileText,
        },
    ];

    const accessItems: NavItem[] = [
        {
            title: 'Users',
            href: toTeamPath('/master/users'),
            icon: Users,
        },
        {
            title: 'Roles',
            href: toTeamPath('/master/roles'),
            icon: ShieldEllipsis,
        },
        {
            title: 'Permissions',
            href: toTeamPath('/master/permissions'),
            icon: KeyRound,
        },
    ];

    const prsItems: NavItem[] = [
        {
            title: 'Data PRS',
            href: toTeamPath('/prs/data-prs'),
            icon: ClipboardList,
        },
    ];

    const prsAngketItems: NavItem[] = [
        {
            title: 'Sudah Lengkap',
            href: toTeamPath('/prs/data-angket?status=sudah_lengkap'),
        },
        {
            title: 'Belum Lengkap',
            href: toTeamPath('/prs/data-angket?status=belum_lengkap'),
        },
        {
            title: 'Sedang Mengisi',
            href: toTeamPath('/prs/data-angket?status=sedang_diisi'),
        },
    ];

    const eraportItems: NavItem[] = [
        {
            title: 'Aspek',
            href: toTeamPath('/eraport/aspeks'),
            icon: NotebookTabs,
        },
        {
            title: 'Indikator',
            href: toTeamPath('/eraport/indikators'),
            icon: FileText,
        },
        {
            title: 'Skala Capaian',
            href: toTeamPath('/eraport/skala-capaians'),
            icon: CircleUserRound,
        },
        {
            title: 'Observasi',
            href: toTeamPath('/eraport/observasis'),
            icon: BookOpenText,
        },
        {
            title: 'Raport Semester',
            href: toTeamPath('/eraport/raports'),
            icon: FileSpreadsheet,
        },
    ];

    const settingsItems: NavItem[] = [
        {
            title: 'Data Sekolah',
            href: toTeamPath('/master/data-sekolah'),
            icon: School,
        },
        {
            title: 'Setting E-Raport',
            href: toTeamPath('/master/setting-eraport'),
            icon: ScrollText,
        },
        {
            title: 'Setting Midtrans',
            href: toTeamPath('/master/setting-midtrans'),
            icon: WalletCards,
        },
        {
            title: 'Setting FCM',
            href: toTeamPath('/master/setting-fcm'),
            icon: BellRing,
        },
        {
            title: 'Profil Admin',
            href: editProfile(),
            icon: CircleUserRound,
        },
        {
            title: 'Keamanan',
            href: editSecurity(),
            icon: LockKeyhole,
        },
        {
            title: 'Tim & Akses',
            href: teamsIndex(),
            icon: Users,
        },
    ];

    const websiteItems: NavItem[] = [
        {
            title: 'Setting Website',
            href: toTeamPath('/master/website/setting'),
            icon: MonitorCog,
        },
        {
            title: 'Informasi Pendaftaran',
            href: toTeamPath('/master/website/informasi-pendaftaran'),
            icon: ClipboardList,
        },
        {
            title: 'Testimoni',
            href: toTeamPath('/master/website/testimoni'),
            icon: BookOpenText,
        },
        {
            title: 'Sarana Prasarana',
            href: toTeamPath('/master/website/sarana-prasarana'),
            icon: Image,
        },
        {
            title: 'Galeri Sekolah',
            href: toTeamPath('/master/website/galeri-sekolah'),
            icon: Images,
        },
    ];

    const masterDataDropdowns: Array<{
        key: 'ppdb' | 'angket' | 'eraport' | 'website';
        title: string;
        icon: typeof BookOpenText;
        items: NavItem[];
    }> = [
        {
            key: 'ppdb',
            title: 'Master PPDB',
            icon: ClipboardList,
            items: masterPpdbItems,
        },
        {
            key: 'angket',
            title: 'Master Angket',
            icon: BookOpenText,
            items: masterAngketItems,
        },
        {
            key: 'eraport',
            title: 'Master E-Rapor',
            icon: NotebookTabs,
            items: eraportItems,
        },
        {
            key: 'website',
            title: 'Master Website',
            icon: MonitorCog,
            items: websiteItems,
        },
    ];

    const [masterDataOpenState, setMasterDataOpenState] = useState<
        Record<'ppdb' | 'angket' | 'eraport' | 'website', boolean>
    >(() => ({
        ppdb: masterPpdbItems.some((item) => isCurrentUrl(item.href)),
        angket: masterAngketItems.some((item) => isCurrentUrl(item.href)),
        eraport: eraportItems.some((item) => isCurrentUrl(item.href)),
        website: websiteItems.some((item) => isCurrentUrl(item.href)),
    }));

    const groupLabelClass = 'text-[12px] font-semibold uppercase tracking-wider text-white/72';
    const menuButtonClass =
        'h-11 rounded-xl text-[15px] font-medium text-white/92 hover:bg-white/10 hover:text-white data-[active=true]:bg-white/18 data-[active=true]:text-white data-[active=true]:shadow-sm';
    const sidebarThemeStyle: CSSProperties = {
        '--sidebar': 'oklch(0.53 0.13 152)',
        '--sidebar-foreground': 'oklch(0.98 0.004 145)',
        '--sidebar-primary': 'oklch(0.58 0.14 152)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
        '--sidebar-accent': 'oklch(0.49 0.11 152)',
        '--sidebar-accent-foreground': 'oklch(0.985 0 0)',
        '--sidebar-border': 'oklch(0.98 0.01 152 / 18%)',
        '--sidebar-ring': 'oklch(0.84 0.06 152)',
    } as CSSProperties;

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            style={sidebarThemeStyle}
            className={[
                'p-0',
                '[&_[data-slot=sidebar-inner]]:bg-gradient-to-b',
                '[&_[data-slot=sidebar-inner]]:from-emerald-600',
                '[&_[data-slot=sidebar-inner]]:via-emerald-700',
                '[&_[data-slot=sidebar-inner]]:to-emerald-800',
                '[&_[data-slot=sidebar-inner]]:shadow-none',
                '[&_[data-slot=sidebar-container]]:shadow-[12px_0_30px_-18px_rgba(16,185,129,0.32)]',
            ].join(' ')}
        >
            <SidebarHeader className="px-4 pt-5">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboardUrl} prefetch>
                                 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
                                    <img
                                        src={schoolLogoUrl}
                                        width={36}
                                        height={36}
                                        className="object-contain"
                                        alt={appName}
                                    />
                                </div>
                                <div className="grid flex-1 text-left">
                                    <span className="truncate text-sm font-semibold text-white">
                                        {appName}
                                    </span>
                                    <span className="truncate text-sm text-white/70">
                                        Admin Panel
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <SidebarMenu className="mt-3">
                    <SidebarMenuItem>
                        <TeamSwitcher />
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="px-3">
                    <SidebarGroupLabel className={groupLabelClass}>
                        Menu Admin
                    </SidebarGroupLabel>
                    <SidebarMenu className="mt-1">
                        {adminItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isCurrentUrl(item.href)}
                                    tooltip={{ children: item.title }}
                                    className={menuButtonClass}
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon className="h-4 w-4" />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup className="px-3">
                    <SidebarGroupLabel className={groupLabelClass}>
                        Master Data
                    </SidebarGroupLabel>
                    <SidebarMenu className="mt-1">
                        {masterDataDropdowns.map((group) => {
                            const hasActiveItem = group.items.some((item) => isCurrentUrl(item.href));
                            const isOpen = masterDataOpenState[group.key] || hasActiveItem;

                            return (
                                <SidebarMenuItem key={group.key}>
                                    <SidebarMenuButton
                                        type="button"
                                        onClick={() =>
                                            setMasterDataOpenState((prev) => ({
                                                ...prev,
                                                [group.key]: !isOpen,
                                            }))
                                        }
                                        isActive={hasActiveItem}
                                        className={`${menuButtonClass} justify-between`}
                                        tooltip={{ children: group.title }}
                                        aria-expanded={isOpen}
                                    >
                                        <span className="flex items-center gap-2">
                                            <group.icon className="h-4 w-4" />
                                            <span>{group.title}</span>
                                        </span>
                                        <ChevronDown
                                            className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : 'rotate-0'}`}
                                        />
                                    </SidebarMenuButton>

                                    {isOpen && (
                                        <SidebarMenuSub className="mt-1 border-white/20">
                                            {group.items.map((item) => (
                                                <SidebarMenuSubItem key={`${group.key}-${item.title}`}>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={isCurrentUrl(item.href)}
                                                        className="h-9 rounded-lg text-[13px] text-white/85 hover:bg-white/10 hover:text-white data-[active=true]:bg-white/16 data-[active=true]:text-white"
                                                    >
                                                        <Link href={item.href} prefetch>
                                                            {item.icon && <item.icon className="h-4 w-4" />}
                                                            <span>{item.title}</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            ))}
                                        </SidebarMenuSub>
                                    )}
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup className="px-3">
                    <SidebarGroupLabel className={groupLabelClass}>
                        Manajemen PRS
                    </SidebarGroupLabel>
                    <SidebarMenu className="mt-1">
                        {prsItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isCurrentUrl(item.href)}
                                    tooltip={{ children: item.title }}
                                    className={menuButtonClass}
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon className="h-4 w-4" />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}

                        <div className="px-2 pt-2 text-[11px] font-semibold tracking-wide text-white/65">
                            Data Angket
                        </div>
                        {prsAngketItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isCurrentUrl(item.href)}
                                    tooltip={{ children: item.title }}
                                    className={menuButtonClass}
                                >
                                    <Link href={item.href} prefetch>
                                        <BookOpenText className="h-4 w-4" />
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup className="px-3">
                    <SidebarGroupLabel className={groupLabelClass}>
                        Akses Admin
                    </SidebarGroupLabel>
                    <SidebarMenu className="mt-1">
                        {accessItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isCurrentUrl(item.href)}
                                    tooltip={{ children: item.title }}
                                    className={menuButtonClass}
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon className="h-4 w-4" />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup className="px-3">
                    <SidebarGroupLabel className={groupLabelClass}>
                        Pengaturan
                    </SidebarGroupLabel>
                    <SidebarMenu className="mt-1">
                        {settingsItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isCurrentUrl(item.href)}
                                    tooltip={{ children: item.title }}
                                    className={menuButtonClass}
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon className="h-4 w-4" />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-white/16 p-0">
             
            </SidebarFooter>
        </Sidebar>
    );
}
