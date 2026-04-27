import { Head } from '@inertiajs/react';
import { Loader2, RefreshCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboard } from '@/routes';

type WebsiteSettingPayload = {
    short_name: string;
    full_name: string;
    logo_url: string | null;
    hero_background_url: string | null;
};

type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};

type Props = {
    currentTeam?: { slug: string } | null;
    website_setting: WebsiteSettingPayload;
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

export default function WebsiteSettingPage({ website_setting: initialSetting }: Props) {
    const [setting, setSetting] = useState<WebsiteSettingPayload>(initialSetting);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [form, setForm] = useState({
        short_name: initialSetting.short_name ?? '',
        full_name: initialSetting.full_name ?? '',
    });

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [heroBackgroundFile, setHeroBackgroundFile] = useState<File | null>(null);
    const [removeLogo, setRemoveLogo] = useState(false);
    const [removeHeroBackground, setRemoveHeroBackground] = useState(false);

    const fetchSetting = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/v1/master/settings/website', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponse<WebsiteSettingPayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal memuat setting website.',
                );
            }

            setSetting(payload.data);
            setForm({
                short_name: payload.data.short_name ?? '',
                full_name: payload.data.full_name ?? '',
            });
            setLogoFile(null);
            setHeroBackgroundFile(null);
            setRemoveLogo(false);
            setRemoveHeroBackground(false);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat setting website.');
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
            const body = new FormData();
            body.append('_method', 'PUT');
            body.append('short_name', form.short_name.trim());
            body.append('full_name', form.full_name.trim());
            body.append('remove_logo', removeLogo ? '1' : '0');
            body.append('remove_hero_background', removeHeroBackground ? '1' : '0');

            if (logoFile) {
                body.append('logo_file', logoFile);
            }

            if (heroBackgroundFile) {
                body.append('hero_background_file', heroBackgroundFile);
            }

            const response = await fetch('/api/v1/master/settings/website', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
                body,
            });

            const payload = (await response.json()) as ApiResponse<WebsiteSettingPayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal menyimpan setting website.',
                );
            }

            setSetting(payload.data);
            setLogoFile(null);
            setHeroBackgroundFile(null);
            setRemoveLogo(false);
            setRemoveHeroBackground(false);
            toast.success(payload.message);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan setting website.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <Head title="Setting Website" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <form onSubmit={handleSave} className="w-full">
                    <Card className="admin-card overflow-hidden border-slate-200 shadow-sm">
                        <CardHeader className="border-b border-slate-200 bg-slate-50/70 pb-4">
                            <CardTitle className="text-lg font-semibold text-slate-900">Setting Website</CardTitle>
                            <p className="text-sm text-slate-600">
                                Atur identitas utama website landing page.
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-5 p-4 text-base text-slate-700 md:p-6">
                            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-5">
                                <h3 className="text-base font-semibold text-slate-900">Identitas Website</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="short_name" className="text-sm font-semibold">Nama Pendek Web</Label>
                                        <Input
                                            id="short_name"
                                            className="h-11 text-base"
                                            value={form.short_name}
                                            onChange={(event) => setForm((prev) => ({ ...prev, short_name: event.target.value }))}
                                            placeholder="Contoh: TKIT Al-Multazam"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="full_name" className="text-sm font-semibold">Nama Lengkap Web</Label>
                                        <Input
                                            id="full_name"
                                            className="h-11 text-base"
                                            value={form.full_name}
                                            onChange={(event) => setForm((prev) => ({ ...prev, full_name: event.target.value }))}
                                            placeholder="Contoh: Portal PPDB TKIT Al-Multazam"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-5">
                                <h3 className="text-base font-semibold text-slate-900">Logo dan Hero Background</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="logo_file" className="text-sm font-semibold">Logo Website</Label>
                                        <Input
                                            id="logo_file"
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="h-11 text-base"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0] ?? null;
                                                setLogoFile(file);
                                                if (file) {
                                                    setRemoveLogo(false);
                                                }
                                            }}
                                        />
                                        <p className="text-xs text-slate-500">Format: JPG/PNG/WEBP, maksimal 2MB.</p>
                                        {setting.logo_url && !removeLogo && !logoFile && (
                                            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                                                <img src={setting.logo_url} alt="Logo website aktif" className="h-12 w-12 rounded object-contain" />
                                                <Button type="button" variant="outline" className="h-9" onClick={() => setRemoveLogo(true)}>
                                                    Hapus Logo
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="hero_background_file" className="text-sm font-semibold">Background Hero</Label>
                                        <Input
                                            id="hero_background_file"
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="h-11 text-base"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0] ?? null;
                                                setHeroBackgroundFile(file);
                                                if (file) {
                                                    setRemoveHeroBackground(false);
                                                }
                                            }}
                                        />
                                        <p className="text-xs text-slate-500">Format: JPG/PNG/WEBP, maksimal 4MB.</p>
                                        {setting.hero_background_url && !removeHeroBackground && !heroBackgroundFile && (
                                            <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                                                <img
                                                    src={setting.hero_background_url}
                                                    alt="Background hero aktif"
                                                    className="h-28 w-full rounded object-cover"
                                                />
                                                <Button type="button" variant="outline" className="h-9" onClick={() => setRemoveHeroBackground(true)}>
                                                    Hapus Background Hero
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:p-5">
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" className="h-11 px-4" onClick={() => void fetchSetting()}>
                                        {isLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-1 h-4 w-4" />}
                                        Refresh Data
                                    </Button>
                                    <Button type="submit" className="h-11 bg-sky-600 px-4 text-white hover:bg-sky-700" disabled={isSaving}>
                                        {isSaving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                                        Simpan Setting Website
                                    </Button>
                                </div>
                            </section>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}

WebsiteSettingPage.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Setting Website',
            href: props.currentTeam ? `/${props.currentTeam.slug}/master/website/setting` : '/master/website/setting',
        },
    ],
});

