import { Link, usePage } from '@inertiajs/react';
import { type CSSProperties } from 'react';
import {
    CircleDot,
    ExternalLink,
    FileText,
    Folder,
    LayoutGrid,
    NotebookTabs,
    ScrollText,
    Settings,
    Shield,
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

type NavigationPage = {
    title: string;
    slug: string;
    url: string;
    icon?: string | null;
    newtab?: boolean;
};

type NavigationGroup = {
    submenu?: string | null;
    pages: NavigationPage[];
};

type NavigationMenu = {
    menu: string;
    groups: NavigationGroup[];
};

type NavigationHeader = {
    header: string;
    menus: NavigationMenu[];
};

const iconMap = {
    dashboard: LayoutGrid,
    users: Users,
    settings: Settings,
    security: Shield,
    laporan: ScrollText,
    angket: NotebookTabs,
    file: FileText,
    folder: Folder,
} as const;

function resolveIcon(icon: string | null | undefined, fallbackKey: string) {
    const normalizedIcon = String(icon ?? '').trim().toLowerCase();
    const normalizedFallback = fallbackKey.toLowerCase();

    const iconFromName = Object.entries(iconMap).find(([key]) => normalizedIcon.includes(key))?.[1];
    if (iconFromName) {
        return iconFromName;
    }

    const iconFromFallback = Object.entries(iconMap).find(([key]) => normalizedFallback.includes(key))?.[1];
    if (iconFromFallback) {
        return iconFromFallback;
    }

    return CircleDot;
}

export function AppSidebar() {
    const page = usePage<{
        name: string;
        auth?: {
            user?: {
                id?: number;
                username?: string | null;
                role?: string | null;
            } | null;
        };
        currentTeam?: { slug: string } | null;
        navigation?: {
            menuTree?: NavigationHeader[];
        } | null;
        schoolProfile?: {
            app_name?: string | null;
            school_logo_url?: string | null;
        };
    }>();
    const { isCurrentUrl } = useCurrentUrl();
    const teamPrefix = page.props.currentTeam ? `/${page.props.currentTeam.slug}` : '';
    const dashboardUrl = page.props.currentTeam ? dashboard(page.props.currentTeam.slug) : '/';
    const appName = page.props.schoolProfile?.app_name?.trim() || page.props.name || 'Aplikasi';
    const schoolLogoUrl = page.props.schoolProfile?.school_logo_url || '/images/sdit.png';
    const user = page.props.auth?.user ?? null;
    const isSuperAdmin =
        user?.role === 'superadmin' ||
        (user?.id === 1 && (user?.username ?? '').toLowerCase() === 'admin');

    const menuTree = Array.isArray(page.props.navigation?.menuTree)
        ? page.props.navigation.menuTree
        : [];
    const safeMenuTree: NavigationHeader[] = menuTree.length > 0
        ? menuTree
        : [{
              header: 'Dashboard',
              menus: [
                  {
                      menu: 'Dashboard',
                      groups: [
                          {
                              submenu: null,
                              pages: [
                                  {
                                      title: 'Dashboard',
                                      slug: 'dashboard',
                                      url: '/dashboard',
                                      icon: 'dashboard',
                                      newtab: false,
                                  },
                              ],
                          },
                      ],
                  },
              ],
          }];

    const toTeamScopedPath = (url: string): string => {
        if (!url.startsWith('/')) {
            return url;
        }

        const adminScopedPrefixes = ['/dashboard', '/master', '/prs', '/eraport'];
        const isAdminScoped = adminScopedPrefixes.some((prefix) => url === prefix || url.startsWith(`${prefix}/`));

        if (!isAdminScoped || teamPrefix === '') {
            return url;
        }

        return `${teamPrefix}${url}`;
    };

    const groupLabelClass = 'text-[12px] font-semibold uppercase tracking-wider text-white/72';
    const menuButtonClass =
        'h-11 rounded-xl text-[15px] font-medium text-white/92 hover:bg-white/10 hover:text-white data-[active=true]:bg-white/18 data-[active=true]:text-white data-[active=true]:shadow-sm';
    const subMenuButtonClass =
        'text-[13px] text-white/80 hover:bg-white/8 hover:text-white data-[active=true]:bg-white/14 data-[active=true]:text-white';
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
                {isSuperAdmin ? (
                    <SidebarMenu className="mt-3">
                        <SidebarMenuItem>
                            <TeamSwitcher />
                        </SidebarMenuItem>
                    </SidebarMenu>
                ) : null}
            </SidebarHeader>

            <SidebarContent>
                {safeMenuTree.map((header) => (
                    <SidebarGroup className="px-3" key={header.header}>
                        <SidebarGroupLabel className={groupLabelClass}>
                            {header.header}
                        </SidebarGroupLabel>
                        <SidebarMenu className="mt-1">
                            {header.menus.map((menu) => {
                                const flatPages = menu.groups.flatMap((group) => group.pages);
                                const isSinglePageMenu =
                                    menu.groups.length === 1 &&
                                    (menu.groups[0]?.submenu === null || menu.groups[0]?.submenu === undefined) &&
                                    flatPages.length === 1;

                                if (isSinglePageMenu) {
                                    const singlePage = flatPages[0];
                                    const href = toTeamScopedPath(singlePage.url);
                                    const Icon = resolveIcon(singlePage.icon, singlePage.slug);

                                    return (
                                        <SidebarMenuItem key={`${menu.menu}-${singlePage.slug}`}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isCurrentUrl(href)}
                                                tooltip={{ children: singlePage.title }}
                                                className={menuButtonClass}
                                            >
                                                <Link
                                                    href={href}
                                                    prefetch={!singlePage.newtab}
                                                    target={singlePage.newtab ? '_blank' : undefined}
                                                    rel={singlePage.newtab ? 'noopener noreferrer' : undefined}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                    <span>{singlePage.title}</span>
                                                    {singlePage.newtab ? <ExternalLink className="ml-auto h-3.5 w-3.5" /> : null}
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                }

                                return (
                                    <SidebarMenuItem key={menu.menu}>
                                        <SidebarMenuButton className={`${menuButtonClass} cursor-default`}>
                                            <Folder className="h-4 w-4" />
                                            <span>{menu.menu}</span>
                                        </SidebarMenuButton>
                                        <SidebarMenuSub>
                                            {menu.groups.map((group, groupIndex) => (
                                                <SidebarMenuSubItem key={`${menu.menu}-group-${groupIndex}`}>
                                                    {group.submenu ? (
                                                        <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white/60">
                                                            {group.submenu}
                                                        </div>
                                                    ) : null}
                                                    {group.pages.map((pageItem) => {
                                                        const href = toTeamScopedPath(pageItem.url);
                                                        const Icon = resolveIcon(pageItem.icon, pageItem.slug);

                                                        return (
                                                            <SidebarMenuSubButton
                                                                key={pageItem.slug}
                                                                asChild
                                                                isActive={isCurrentUrl(href)}
                                                                className={subMenuButtonClass}
                                                            >
                                                                <Link
                                                                    href={href}
                                                                    prefetch={!pageItem.newtab}
                                                                    target={pageItem.newtab ? '_blank' : undefined}
                                                                    rel={pageItem.newtab ? 'noopener noreferrer' : undefined}
                                                                >
                                                                    <Icon className="h-4 w-4" />
                                                                    <span>{pageItem.title}</span>
                                                                    {pageItem.newtab ? <ExternalLink className="ml-auto h-3.5 w-3.5" /> : null}
                                                                </Link>
                                                            </SidebarMenuSubButton>
                                                        );
                                                    })}
                                                </SidebarMenuSubItem>
                                            ))}
                                        </SidebarMenuSub>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="border-t border-white/16 p-0" />
        </Sidebar>
    );
}
