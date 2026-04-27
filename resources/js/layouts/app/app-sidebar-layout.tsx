import { AdminFooter } from '@/components/admin-footer';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { FcmBootstrap } from '@/components/fcm-bootstrap';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="admin-theme overflow-x-hidden bg-gradient-to-b from-sky-50 via-sky-50/60 to-white md:peer-data-[variant=inset]:m-0 md:peer-data-[variant=inset]:rounded-none md:peer-data-[variant=inset]:shadow-none md:peer-data-[variant=inset]:ml-0"
            >
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <FcmBootstrap />
                <div className="flex flex-1 flex-col">{children}</div>
                <AdminFooter />
            </AppContent>
        </AppShell>
    );
}
