import { Head } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, Copy, ExternalLink, Loader2, RefreshCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dashboard } from '@/routes';

type MidtransSettingPayload = {
    is_production: boolean;
    merchant_id: string | null;
    snap_url: string | null;
    server_key: string | null;
    client_key: string | null;
    is_server_key_configured: boolean;
    is_client_key_configured: boolean;
    notification_url: string;
};

type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};

type Props = {
    currentTeam?: { slug: string } | null;
    midtrans: MidtransSettingPayload;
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

function statusText(isConfigured: boolean): string {
    return isConfigured ? 'Sudah Diisi' : 'Belum Diisi';
}

export default function MidtransSettingPage({ midtrans: initialMidtrans }: Props) {
    const [midtrans, setMidtrans] = useState<MidtransSettingPayload>(initialMidtrans);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [copied, setCopied] = useState<string | null>(null);
    const [form, setForm] = useState({
        is_production: initialMidtrans.is_production ? '1' : '0',
        merchant_id: initialMidtrans.merchant_id ?? '',
        snap_url: initialMidtrans.snap_url ?? '',
        server_key: initialMidtrans.server_key ?? '',
        client_key: initialMidtrans.client_key ?? '',
    });

    const fetchSetting = async () => {
        setIsLoading(true);

        try {
            const response = await fetch('/api/v1/master/settings/midtrans', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponse<MidtransSettingPayload> | { message?: string };

            if (!response.ok || !('success' in payload) || payload.success !== true) {
                const message =
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal memuat setting Midtrans.';
                throw new Error(message);
            }

            setMidtrans(payload.data);
            setForm((prev) => ({
                ...prev,
                is_production: payload.data.is_production ? '1' : '0',
                merchant_id: payload.data.merchant_id ?? '',
                snap_url: payload.data.snap_url ?? '',
                server_key: payload.data.server_key ?? '',
                client_key: payload.data.client_key ?? '',
            }));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat setting Midtrans.');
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
            const response = await fetch('/api/v1/master/settings/midtrans', {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
                body: JSON.stringify({
                    is_production: form.is_production === '1',
                    merchant_id: form.merchant_id.trim() === '' ? null : form.merchant_id.trim(),
                    snap_url: form.snap_url.trim() === '' ? null : form.snap_url.trim(),
                    server_key: form.server_key.trim() === '' ? null : form.server_key.trim(),
                    client_key: form.client_key.trim() === '' ? null : form.client_key.trim(),
                }),
            });

            const payload = (await response.json()) as ApiResponse<MidtransSettingPayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                const message =
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal menyimpan setting Midtrans.';
                throw new Error(message);
            }

            setMidtrans(payload.data);
            setForm((prev) => ({
                ...prev,
                server_key: payload.data.server_key ?? prev.server_key,
                client_key: payload.data.client_key ?? prev.client_key,
            }));
            toast.success(payload.message);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan setting Midtrans.');
        } finally {
            setIsSaving(false);
        }
    };

    const copyToClipboard = async (label: string, value: string) => {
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

            setCopied(label);
            window.setTimeout(() => setCopied((prev) => (prev === label ? null : prev)), 1400);
        } catch {
            setCopied(null);
        }
    };

    const envMode = form.is_production === '1' ? 'Production' : 'Sandbox';

    return (
        <>
            <Head title="Setting Midtrans" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
               

                <form onSubmit={handleSave}>
                    <Card className="admin-card border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-semibold text-slate-900">Setting Midtrans</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-7 text-base text-slate-700">
                            <section className="space-y-4">
                                <h3 className="text-base font-semibold text-slate-900">Konfigurasi Utama</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Mode Midtrans</Label>
                                        <Select
                                            value={form.is_production}
                                            onValueChange={(value) => setForm((prev) => ({ ...prev, is_production: value }))}
                                        >
                                            <SelectTrigger className="h-11 text-base">
                                                <SelectValue placeholder="Pilih mode" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="0">Sandbox</SelectItem>
                                                <SelectItem value="1">Production</SelectItem>
                                            </SelectContent>
                                        </Select>
                                       
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="merchant_id" className="text-sm font-semibold">Merchant ID</Label>
                                        <Input
                                            id="merchant_id"
                                            className="h-11 text-base"
                                            value={form.merchant_id}
                                            onChange={(event) => setForm((prev) => ({ ...prev, merchant_id: event.target.value }))}
                                            placeholder="Contoh: G123456789"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="snap_url" className="text-sm font-semibold">Snap URL Override (Opsional)</Label>
                                    <Input
                                        id="snap_url"
                                        className="h-11 text-base"
                                        value={form.snap_url}
                                        onChange={(event) => setForm((prev) => ({ ...prev, snap_url: event.target.value }))}
                                        placeholder="https://app.sandbox.midtrans.com/snap/v1"
                                    />
                                </div>
                            </section>

                            <section className="space-y-4 border-t border-slate-200 pt-6">
                                <h3 className="text-base font-semibold text-slate-900">Kredensial Midtrans</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="server_key" className="text-sm font-semibold">Server / API Key</Label>
                                        <Input
                                            id="server_key"
                                            className="h-11 text-base"
                                            value={form.server_key}
                                            onChange={(event) => setForm((prev) => ({ ...prev, server_key: event.target.value }))}
                                            placeholder="Isi untuk mengganti API key"
                                        />
                                       
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="client_key" className="text-sm font-semibold">Client Key</Label>
                                        <Input
                                            id="client_key"
                                            className="h-11 text-base"
                                            value={form.client_key}
                                            onChange={(event) => setForm((prev) => ({ ...prev, client_key: event.target.value }))}
                                            placeholder="Isi untuk mengganti client key"
                                        />
                                        
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4 border-t border-slate-200 pt-6">
                                <h3 className="text-base font-semibold text-slate-900">Webhook Notification URL</h3>
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                    <p className="break-all font-mono text-sm text-slate-800">{midtrans.notification_url}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-10 px-4"
                                        onClick={() => void copyToClipboard('webhook', midtrans.notification_url)}
                                    >
                                        <Copy className="mr-1 h-4 w-4" />
                                        {copied === 'webhook' ? 'Tersalin' : 'Copy URL'}
                                    </Button>
                                    <Button type="button" variant="outline" className="h-10 px-4" asChild>
                                        <a
                                            href="https://dashboard.midtrans.com/settings/config_info"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <ExternalLink className="mr-1 h-4 w-4" />
                                            Buka Dashboard Midtrans
                                        </a>
                                    </Button>
                                    <Button type="button" variant="outline" className="h-10 px-4" onClick={() => void fetchSetting()}>
                                        {isLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-1 h-4 w-4" />}
                                        Refresh Data
                                    </Button>
                                </div>
                            </section>

                            <div className="border-t border-slate-200 pt-6">
                                <Button type="submit" className="h-11 px-5 bg-sky-600 text-base text-white hover:bg-sky-700" disabled={isSaving}>
                                    {isSaving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                                    Simpan Setting Midtrans
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}

MidtransSettingPage.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Setting Midtrans',
            href: props.currentTeam ? `/${props.currentTeam.slug}/master/setting-midtrans` : '/master/setting-midtrans',
        },
    ],
});
