import type { Auth } from '@/types/auth';
import type { Team } from '@/types/teams';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            schoolProfile: {
                app_name: string;
                school_logo_url: string | null;
            };
            auth: Auth;
            fcm?: {
                enabled?: boolean;
                api_key?: string | null;
                auth_domain?: string | null;
                project_id?: string | null;
                messaging_sender_id?: string | null;
                app_id?: string | null;
                vapid_public_key?: string | null;
            };
            sidebarOpen: boolean;
            currentTeam: Team | null;
            teams: Team[];
            navigation?: {
                teamSlug: string | null;
                role: string | null;
                visibleMenuKeys: string[];
            };
            [key: string]: unknown;
        };
    }
}
