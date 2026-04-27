import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { initializeFcmPush } from '@/lib/fcm-client';

type Props = {
    auth?: {
        user?: {
            id: number;
        } | null;
    };
    fcm?: {
        enabled?: boolean;
        api_key?: string | null;
        auth_domain?: string | null;
        project_id?: string | null;
        messaging_sender_id?: string | null;
        app_id?: string | null;
        vapid_public_key?: string | null;
    };
};

export function FcmBootstrap() {
    const [pageProps, setPageProps] = useState<Props>(() => getPagePropsFromRuntime());
    const userId = Number(pageProps.auth?.user?.id ?? 0);
    const fcmConfig = pageProps.fcm;

    useEffect(() => {
        const syncPageProps = (event: Event) => {
            const navigateEvent = event as CustomEvent<{ page?: { props?: Props } }>;
            const nextProps = navigateEvent.detail?.page?.props ?? getPagePropsFromRuntime();
            setPageProps(nextProps);
        };

        window.addEventListener('inertia:navigate', syncPageProps);

        return () => {
            window.removeEventListener('inertia:navigate', syncPageProps);
        };
    }, []);

    useEffect(() => {
        if (userId <= 0) {
            return;
        }

        void initializeFcmPush(fcmConfig, userId, (payload) => {
            const title = String((payload.notification as { title?: string } | undefined)?.title ?? 'Notifikasi Baru');
            const body = String((payload.notification as { body?: string } | undefined)?.body ?? '');

            toast.info(
                body !== '' ? `${title}: ${body}` : title,
                { autoClose: 4500 },
            );
        });
    }, [fcmConfig, userId]);

    return null;
}

function getPagePropsFromRuntime(): Props {
    if (typeof window === 'undefined') {
        return {};
    }

    const stateProps = (window.history.state as { page?: { props?: Props } } | null)?.page?.props;
    if (stateProps) {
        return stateProps;
    }

    const root = document.getElementById('app');
    const rawPage = root?.dataset?.page;
    if (!rawPage) {
        return {};
    }

    try {
        const parsed = JSON.parse(rawPage) as { props?: Props };
        return parsed.props ?? {};
    } catch {
        return {};
    }
}
