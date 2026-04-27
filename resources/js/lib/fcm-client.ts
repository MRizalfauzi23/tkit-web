type FcmPageConfig = {
    enabled?: boolean;
    api_key?: string | null;
    auth_domain?: string | null;
    project_id?: string | null;
    messaging_sender_id?: string | null;
    app_id?: string | null;
    vapid_public_key?: string | null;
};

type FirebaseCompatApp = {
    messaging: () => {
        getToken: (options: {
            vapidKey: string;
            serviceWorkerRegistration: ServiceWorkerRegistration;
        }) => Promise<string>;
        onMessage: (callback: (payload: Record<string, unknown>) => void) => void;
    };
};

type FirebaseCompatWindow = Window & {
    firebase?: {
        apps?: FirebaseCompatApp[];
        initializeApp: (config: Record<string, string>) => FirebaseCompatApp;
        app: () => FirebaseCompatApp;
        messaging: FirebaseCompatApp['messaging'];
    };
};

const TOKEN_KEY = 'fcm:web:token';
const USER_KEY = 'fcm:web:user';
let messageListenerBound = false;

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') {
        return null;
    }

    const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));

    return cookie ? cookie.split('=')[1] ?? null : null;
}

async function loadScript(src: string): Promise<void> {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
        if (existing.dataset.loaded === 'true') {
            return;
        }

        await new Promise<void>((resolve, reject) => {
            existing.addEventListener('load', () => resolve(), { once: true });
            existing.addEventListener('error', () => reject(new Error(`Gagal memuat script ${src}`)), { once: true });
        });

        return;
    }

    await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.addEventListener(
            'load',
            () => {
                script.dataset.loaded = 'true';
                resolve();
            },
            { once: true },
        );
        script.addEventListener('error', () => reject(new Error(`Gagal memuat script ${src}`)), { once: true });
        document.head.appendChild(script);
    });
}

async function ensureFirebaseCompatLoaded(): Promise<FirebaseCompatWindow['firebase']> {
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

    const win = window as FirebaseCompatWindow;
    if (!win.firebase) {
        throw new Error('Firebase SDK tidak tersedia di browser.');
    }

    return win.firebase;
}

async function saveTokenToBackend(token: string): Promise<void> {
    await fetch('/api/v1/notifications/fcm-tokens', {
        method: 'POST',
        credentials: 'include',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
        },
        body: JSON.stringify({
            token,
            platform: 'web',
            device_name: navigator.platform || 'browser',
        }),
    });
}

export async function revokeStoredFcmToken(): Promise<void> {
    if (typeof window === 'undefined') {
        return;
    }

    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
        return;
    }

    await fetch('/api/v1/notifications/fcm-tokens', {
        method: 'DELETE',
        credentials: 'include',
        keepalive: true,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
        },
        body: JSON.stringify({ token }),
    });

    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
}

export async function initializeFcmPush(
    config: FcmPageConfig | undefined,
    userId: number,
    onForegroundMessage?: (payload: Record<string, unknown>) => void,
): Promise<void> {
    if (typeof window === 'undefined') {
        return;
    }

    if (!config?.enabled) {
        return;
    }

    if (!window.isSecureContext) {
        return;
    }

    if (!('serviceWorker' in navigator) || !('Notification' in window)) {
        return;
    }

    const vapidPublicKey = (config.vapid_public_key ?? '').trim();
    if (vapidPublicKey === '') {
        return;
    }

    const firebaseConfig = {
        apiKey: (config.api_key ?? '').trim(),
        authDomain: (config.auth_domain ?? '').trim(),
        projectId: (config.project_id ?? '').trim(),
        messagingSenderId: (config.messaging_sender_id ?? '').trim(),
        appId: (config.app_id ?? '').trim(),
    };

    if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.messagingSenderId || !firebaseConfig.appId) {
        return;
    }

    const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();

    if (permission !== 'granted') {
        return;
    }

    const firebase = await ensureFirebaseCompatLoaded();
    if (!firebase.apps || firebase.apps.length === 0) {
        firebase.initializeApp(firebaseConfig);
    }

    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const messaging = firebase.messaging();
    const token = await messaging.getToken({
        vapidKey: vapidPublicKey,
        serviceWorkerRegistration: registration,
    });

    if (!token) {
        return;
    }

    const previousToken = window.localStorage.getItem(TOKEN_KEY);
    const previousUserId = Number(window.localStorage.getItem(USER_KEY) ?? '0');
    if (previousToken !== token || previousUserId !== userId) {
        await saveTokenToBackend(token);
        window.localStorage.setItem(TOKEN_KEY, token);
        window.localStorage.setItem(USER_KEY, String(userId));
    }

    if (!messageListenerBound) {
        messaging.onMessage((payload) => {
            onForegroundMessage?.(payload);
        });
        messageListenerBound = true;
    }
}

