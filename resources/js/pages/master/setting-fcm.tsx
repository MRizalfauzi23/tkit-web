import { Head } from '@inertiajs/react';
import { Loader2, RefreshCcw, Save, SendHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dashboard } from '@/routes';

type FcmSettingPayload = {
    enabled: boolean;
    project_id: string | null;
    client_email: string | null;
    private_key: string | null;
    service_account_json: string | null;
    service_account_path: string | null;
    api_key: string | null;
    auth_domain: string | null;
    messaging_sender_id: string | null;
    app_id: string | null;
    vapid_public_key: string | null;
};

type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};

type FcmTestResponse = {
    total_tokens: number;
    success_count: number;
    failed_count: number;
    errors: Array<{
        token: string;
        message: string;
        invalid_token: boolean;
    }>;
};

type Props = {
    currentTeam?: { slug: string } | null;
    fcm_setting: FcmSettingPayload;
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

export default function FcmSettingPage({ fcm_setting: initialSetting }: Props) {
    const [setting, setSetting] = useState<FcmSettingPayload>(initialSetting);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isSendingTest, setIsSendingTest] = useState(false);
    const [testResult, setTestResult] = useState<FcmTestResponse | null>(null);
    const [form, setForm] = useState({
        enabled: initialSetting.enabled ? '1' : '0',
        project_id: initialSetting.project_id ?? '',
        client_email: initialSetting.client_email ?? '',
        private_key: initialSetting.private_key ?? '',
        service_account_json: initialSetting.service_account_json ?? '',
        service_account_path: initialSetting.service_account_path ?? '',
        api_key: initialSetting.api_key ?? '',
        auth_domain: initialSetting.auth_domain ?? '',
        messaging_sender_id: initialSetting.messaging_sender_id ?? '',
        app_id: initialSetting.app_id ?? '',
        vapid_public_key: initialSetting.vapid_public_key ?? '',
    });
    const [testForm, setTestForm] = useState({
        title: 'Tes Push Notifikasi',
        body: 'FCM berhasil tersambung ke perangkat Anda.',
        url: '/user/dashboard',
    });

    const fetchSetting = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/v1/master/settings/fcm', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponse<FcmSettingPayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal memuat setting FCM.',
                );
            }

            setSetting(payload.data);
            setForm({
                enabled: payload.data.enabled ? '1' : '0',
                project_id: payload.data.project_id ?? '',
                client_email: payload.data.client_email ?? '',
                private_key: payload.data.private_key ?? '',
                service_account_json: payload.data.service_account_json ?? '',
                service_account_path: payload.data.service_account_path ?? '',
                api_key: payload.data.api_key ?? '',
                auth_domain: payload.data.auth_domain ?? '',
                messaging_sender_id: payload.data.messaging_sender_id ?? '',
                app_id: payload.data.app_id ?? '',
                vapid_public_key: payload.data.vapid_public_key ?? '',
            });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat setting FCM.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void fetchSetting();
    }, []);

    const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSaving(true);

        try {
            const response = await fetch('/api/v1/master/settings/fcm', {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
                body: JSON.stringify({
                    enabled: form.enabled === '1',
                    project_id: form.project_id.trim() === '' ? null : form.project_id.trim(),
                    client_email: form.client_email.trim() === '' ? null : form.client_email.trim(),
                    private_key: form.private_key.trim() === '' ? null : form.private_key.trim(),
                    service_account_json: form.service_account_json.trim() === '' ? null : form.service_account_json.trim(),
                    service_account_path: form.service_account_path.trim() === '' ? null : form.service_account_path.trim(),
                    api_key: form.api_key.trim() === '' ? null : form.api_key.trim(),
                    auth_domain: form.auth_domain.trim() === '' ? null : form.auth_domain.trim(),
                    messaging_sender_id: form.messaging_sender_id.trim() === '' ? null : form.messaging_sender_id.trim(),
                    app_id: form.app_id.trim() === '' ? null : form.app_id.trim(),
                    vapid_public_key: form.vapid_public_key.trim() === '' ? null : form.vapid_public_key.trim(),
                }),
            });

            const payload = (await response.json()) as ApiResponse<FcmSettingPayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal menyimpan setting FCM.',
                );
            }

            setSetting(payload.data);
            toast.success(payload.message);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan setting FCM.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSendTest = async () => {
        setIsSendingTest(true);
        setTestResult(null);

        try {
            const response = await fetch('/api/v1/master/settings/fcm/test', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
                body: JSON.stringify({
                    title: testForm.title.trim() === '' ? null : testForm.title.trim(),
                    body: testForm.body.trim() === '' ? null : testForm.body.trim(),
                    url: testForm.url.trim() === '' ? null : testForm.url.trim(),
                }),
            });

            const payload = (await response.json()) as ApiResponse<FcmTestResponse> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal mengirim test notifikasi.',
                );
            }

            setTestResult(payload.data);
            toast.success(payload.message);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal mengirim test notifikasi.');
        } finally {
            setIsSendingTest(false);
        }
    };

    return (
        <>
            <Head title="Setting FCM" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <form onSubmit={handleSave}>
                    <Card className="admin-card border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-semibold text-slate-900">Setting Firebase Cloud Messaging</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-7 text-base text-slate-700">
                            <section className="space-y-4">
                                <h3 className="text-base font-semibold text-slate-900">Status Fitur</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">FCM Push Notification</Label>
                                        <Select
                                            value={form.enabled}
                                            onValueChange={(value) => setForm((prev) => ({ ...prev, enabled: value }))}
                                        >
                                            <SelectTrigger className="h-11 text-base">
                                                <SelectValue placeholder="Pilih status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Aktif</SelectItem>
                                                <SelectItem value="0">Nonaktif</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="project_id" className="text-sm font-semibold">Project ID</Label>
                                        <Input
                                            id="project_id"
                                            className="h-11 text-base"
                                            value={form.project_id}
                                            onChange={(event) => setForm((prev) => ({ ...prev, project_id: event.target.value }))}
                                            placeholder="Contoh: my-firebase-project"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4 border-t border-slate-200 pt-6">
                                <h3 className="text-base font-semibold text-slate-900">Kredensial Server (Service Account)</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="client_email" className="text-sm font-semibold">Client Email</Label>
                                        <Input
                                            id="client_email"
                                            className="h-11 text-base"
                                            value={form.client_email}
                                            onChange={(event) => setForm((prev) => ({ ...prev, client_email: event.target.value }))}
                                            placeholder="firebase-adminsdk-xxx@project.iam.gserviceaccount.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="service_account_path" className="text-sm font-semibold">Service Account Path (Opsional)</Label>
                                        <Input
                                            id="service_account_path"
                                            className="h-11 text-base"
                                            value={form.service_account_path}
                                            onChange={(event) => setForm((prev) => ({ ...prev, service_account_path: event.target.value }))}
                                            placeholder="C:\\secure\\firebase-service-account.json"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="private_key" className="text-sm font-semibold">Private Key</Label>
                                    <textarea
                                        id="private_key"
                                        value={form.private_key}
                                        onChange={(event) => setForm((prev) => ({ ...prev, private_key: event.target.value }))}
                                        placeholder="-----BEGIN PRIVATE KEY-----"
                                        rows={5}
                                        className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="service_account_json" className="text-sm font-semibold">Service Account JSON (Opsional)</Label>
                                    <textarea
                                        id="service_account_json"
                                        value={form.service_account_json}
                                        onChange={(event) => setForm((prev) => ({ ...prev, service_account_json: event.target.value }))}
                                        placeholder='{"type":"service_account","project_id":"..."}'
                                        rows={5}
                                        className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    />
                                </div>
                            </section>

                            <section className="space-y-4 border-t border-slate-200 pt-6">
                                <h3 className="text-base font-semibold text-slate-900">Konfigurasi Web Push (Client)</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="api_key" className="text-sm font-semibold">API Key</Label>
                                        <Input
                                            id="api_key"
                                            className="h-11 text-base"
                                            value={form.api_key}
                                            onChange={(event) => setForm((prev) => ({ ...prev, api_key: event.target.value }))}
                                            placeholder="AIza..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="auth_domain" className="text-sm font-semibold">Auth Domain</Label>
                                        <Input
                                            id="auth_domain"
                                            className="h-11 text-base"
                                            value={form.auth_domain}
                                            onChange={(event) => setForm((prev) => ({ ...prev, auth_domain: event.target.value }))}
                                            placeholder="my-project.firebaseapp.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="messaging_sender_id" className="text-sm font-semibold">Messaging Sender ID</Label>
                                        <Input
                                            id="messaging_sender_id"
                                            className="h-11 text-base"
                                            value={form.messaging_sender_id}
                                            onChange={(event) => setForm((prev) => ({ ...prev, messaging_sender_id: event.target.value }))}
                                            placeholder="1234567890"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="app_id" className="text-sm font-semibold">App ID</Label>
                                        <Input
                                            id="app_id"
                                            className="h-11 text-base"
                                            value={form.app_id}
                                            onChange={(event) => setForm((prev) => ({ ...prev, app_id: event.target.value }))}
                                            placeholder="1:1234567890:web:abcdef"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="vapid_public_key" className="text-sm font-semibold">VAPID Public Key</Label>
                                    <Input
                                        id="vapid_public_key"
                                        className="h-11 text-base"
                                        value={form.vapid_public_key}
                                        onChange={(event) => setForm((prev) => ({ ...prev, vapid_public_key: event.target.value }))}
                                        placeholder="BExxx..."
                                    />
                                </div>
                            </section>

                            <section className="space-y-3 border-t border-slate-200 pt-6">
                                <p className="text-sm text-slate-600">
                                    Status saat ini: <span className="font-semibold text-slate-900">{setting.enabled ? 'Aktif' : 'Nonaktif'}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" className="h-11 px-4" onClick={() => void fetchSetting()}>
                                        {isLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-1 h-4 w-4" />}
                                        Refresh Data
                                    </Button>
                                    <Button type="submit" className="h-11 bg-sky-600 px-4 text-white hover:bg-sky-700" disabled={isSaving}>
                                        {isSaving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                                        Simpan Setting FCM
                                    </Button>
                                </div>
                            </section>

                            <section className="space-y-4 border-t border-slate-200 pt-6">
                                <h3 className="text-base font-semibold text-slate-900">Test Push Notification</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="test_title" className="text-sm font-semibold">Judul Notifikasi</Label>
                                        <Input
                                            id="test_title"
                                            className="h-11 text-base"
                                            value={testForm.title}
                                            onChange={(event) => setTestForm((prev) => ({ ...prev, title: event.target.value }))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="test_url" className="text-sm font-semibold">URL Tujuan</Label>
                                        <Input
                                            id="test_url"
                                            className="h-11 text-base"
                                            value={testForm.url}
                                            onChange={(event) => setTestForm((prev) => ({ ...prev, url: event.target.value }))}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="test_body" className="text-sm font-semibold">Isi Notifikasi</Label>
                                    <Input
                                        id="test_body"
                                        className="h-11 text-base"
                                        value={testForm.body}
                                        onChange={(event) => setTestForm((prev) => ({ ...prev, body: event.target.value }))}
                                    />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        className="h-11 bg-emerald-600 px-4 text-white hover:bg-emerald-700"
                                        onClick={() => void handleSendTest()}
                                        disabled={isSendingTest}
                                    >
                                        {isSendingTest ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <SendHorizontal className="mr-1 h-4 w-4" />}
                                        Kirim Test ke Perangkat Saya
                                    </Button>
                                </div>

                                {testResult && (
                                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                                        <p>Total token: {testResult.total_tokens}</p>
                                        <p>Sukses: {testResult.success_count}</p>
                                        <p>Gagal: {testResult.failed_count}</p>
                                        {testResult.errors.length > 0 && (
                                            <div className="mt-2 space-y-1">
                                                {testResult.errors.map((error) => (
                                                    <p key={`${error.token}-${error.message}`} className="text-rose-700">
                                                        {error.token} - {error.message}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </section>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}

FcmSettingPage.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Setting FCM',
            href: props.currentTeam ? `/${props.currentTeam.slug}/master/setting-fcm` : '/master/setting-fcm',
        },
    ],
});
