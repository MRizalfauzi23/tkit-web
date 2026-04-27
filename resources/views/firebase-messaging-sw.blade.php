/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

const fcmEnabled = @json($fcmEnabled);
const firebaseConfig = @json($fcmConfig);

if (fcmEnabled && firebaseConfig?.apiKey && firebaseConfig?.projectId) {
    firebase.initializeApp(firebaseConfig);
    const messaging = firebase.messaging();

    messaging.onBackgroundMessage((payload) => {
        const notificationTitle = payload?.notification?.title ?? 'Notifikasi Baru';
        const notificationOptions = {
            body: payload?.notification?.body ?? '',
            icon: '/images/sdit.png',
            data: {
                url: payload?.data?.url ?? '/user/dashboard',
            },
        };

        self.registration.showNotification(notificationTitle, notificationOptions);
    });
}

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = event.notification?.data?.url ?? '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if ('focus' in client) {
                    client.navigate(targetUrl);
                    return client.focus();
                }
            }

            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }

            return Promise.resolve();
        }),
    );
});

