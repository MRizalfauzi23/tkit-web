import { Head } from '@inertiajs/react';
import { Loader2, RefreshCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dashboard } from '@/routes';

type EraportSettingPayload = {
    paper_size: 'A4' | 'F4' | 'LETTER' | 'LEGAL';
    orientation: 'portrait' | 'landscape';
    margin_mm: number;
    default_print_format: 'matriks' | 'naratif' | 'hybrid';
    print_theme: 'classic' | 'sky';
    show_logo: boolean;
    logo_url: string | null;
    header_title: string;
    header_subtitle: string;
    narrative_title: string;
    show_page_number: boolean;
};

type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};

type Props = {
    currentTeam?: { slug: string } | null;
    eraport_setting: EraportSettingPayload;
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

export default function EraportSettingPage({ eraport_setting: initialSetting }: Props) {
    const [setting, setSetting] = useState<EraportSettingPayload>(initialSetting);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [selectedLogoFile, setSelectedLogoFile] = useState<File | null>(null);
    const [removeLogo, setRemoveLogo] = useState(false);
    const [form, setForm] = useState({
        paper_size: initialSetting.paper_size,
        orientation: initialSetting.orientation,
        margin_mm: String(initialSetting.margin_mm),
        default_print_format: initialSetting.default_print_format,
        print_theme: initialSetting.print_theme ?? 'classic',
        show_logo: initialSetting.show_logo ? '1' : '0',
        header_title: initialSetting.header_title ?? '',
        header_subtitle: initialSetting.header_subtitle ?? '',
        narrative_title: initialSetting.narrative_title ?? '',
        show_page_number: initialSetting.show_page_number ? '1' : '0',
    });

    const fetchSetting = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/v1/master/settings/eraport', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponse<EraportSettingPayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal memuat setting E-Raport.',
                );
            }

            setSetting(payload.data);
            setSelectedLogoFile(null);
            setRemoveLogo(false);
            setForm({
                paper_size: payload.data.paper_size,
                orientation: payload.data.orientation,
                margin_mm: String(payload.data.margin_mm),
                default_print_format: payload.data.default_print_format,
                print_theme: payload.data.print_theme ?? 'classic',
                show_logo: payload.data.show_logo ? '1' : '0',
                header_title: payload.data.header_title ?? '',
                header_subtitle: payload.data.header_subtitle ?? '',
                narrative_title: payload.data.narrative_title ?? '',
                show_page_number: payload.data.show_page_number ? '1' : '0',
            });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat setting E-Raport.');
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
            const margin = Number.parseInt(form.margin_mm, 10);
            const body = new FormData();
            body.append('_method', 'PUT');
            body.append('paper_size', form.paper_size);
            body.append('orientation', form.orientation);
            body.append('margin_mm', String(Number.isFinite(margin) ? margin : 8));
            body.append('default_print_format', form.default_print_format);
            body.append('print_theme', form.print_theme);
            body.append('show_logo', form.show_logo === '1' ? '1' : '0');
            body.append('header_title', form.header_title.trim());
            body.append('header_subtitle', form.header_subtitle.trim());
            body.append('narrative_title', form.narrative_title.trim());
            body.append('show_page_number', form.show_page_number === '1' ? '1' : '0');
            body.append('remove_logo', removeLogo ? '1' : '0');

            if (selectedLogoFile) {
                body.append('logo_file', selectedLogoFile);
            }

            const response = await fetch('/api/v1/master/settings/eraport', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
                body,
            });

            const payload = (await response.json()) as ApiResponse<EraportSettingPayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal menyimpan setting E-Raport.',
                );
            }

            setSetting(payload.data);
            setSelectedLogoFile(null);
            setRemoveLogo(false);
            toast.success(payload.message);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan setting E-Raport.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <Head title="Setting E-Raport" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <form onSubmit={handleSave} className="mx-auto w-full max-w-6xl">
                    <Card className="admin-card overflow-hidden border-slate-200 shadow-sm">
                        <CardHeader className="border-b border-slate-200 bg-slate-50/70 pb-4">
                            <CardTitle className="text-lg font-semibold text-slate-900">Setting E-Raport</CardTitle>
                            <p className="text-sm text-slate-600">
                                Atur tampilan cetak sesuai format sekolah agar mudah dibaca guru dan admin.
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-5 p-4 text-base text-slate-700 md:p-6">
                            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-5">
                                <h3 className="text-base font-semibold text-slate-900">Layout Cetak</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Jenis Kertas</Label>
                                        <Select
                                            value={form.paper_size}
                                            onValueChange={(value) =>
                                                setForm((prev) => ({ ...prev, paper_size: value as EraportSettingPayload['paper_size'] }))
                                            }
                                        >
                                            <SelectTrigger className="h-11 w-full text-base">
                                                <SelectValue placeholder="Pilih jenis kertas" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="A4">A4</SelectItem>
                                                <SelectItem value="F4">F4</SelectItem>
                                                <SelectItem value="LETTER">Letter</SelectItem>
                                                <SelectItem value="LEGAL">Legal</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Orientasi</Label>
                                        <Select
                                            value={form.orientation}
                                            onValueChange={(value) =>
                                                setForm((prev) => ({ ...prev, orientation: value as EraportSettingPayload['orientation'] }))
                                            }
                                        >
                                            <SelectTrigger className="h-11 w-full text-base">
                                                <SelectValue placeholder="Pilih orientasi" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="portrait">Portrait</SelectItem>
                                                <SelectItem value="landscape">Landscape</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="margin_mm" className="text-sm font-semibold">Margin (mm)</Label>
                                        <Input
                                            id="margin_mm"
                                            className="h-11 text-base"
                                            value={form.margin_mm}
                                            onChange={(event) => setForm((prev) => ({ ...prev, margin_mm: event.target.value }))}
                                            placeholder="8"
                                            inputMode="numeric"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Format Default Cetak</Label>
                                        <Select
                                            value={form.default_print_format}
                                            onValueChange={(value) =>
                                                setForm((prev) => ({ ...prev, default_print_format: value as EraportSettingPayload['default_print_format'] }))
                                            }
                                        >
                                            <SelectTrigger className="h-11 text-base">
                                                <SelectValue placeholder="Pilih format default" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="matriks">Matriks</SelectItem>
                                                <SelectItem value="naratif">Naratif</SelectItem>
                                                <SelectItem value="hybrid">Hybrid (Per Aspek)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-2 md:max-w-md">
                                    <Label className="text-sm font-semibold">Tema Desain Cetak</Label>
                                    <Select
                                        value={form.print_theme}
                                        onValueChange={(value) =>
                                            setForm((prev) => ({ ...prev, print_theme: value as EraportSettingPayload['print_theme'] }))
                                        }
                                    >
                                        <SelectTrigger className="h-11 text-base">
                                            <SelectValue placeholder="Pilih tema desain" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="classic">Polos (Tanpa Warna)</SelectItem>
                                            <SelectItem value="sky">Biru Langit + Awan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </section>

                            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-5">
                                <h3 className="text-base font-semibold text-slate-900">Header & Logo</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Tampilkan Logo</Label>
                                        <Select
                                            value={form.show_logo}
                                            onValueChange={(value) => setForm((prev) => ({ ...prev, show_logo: value }))}
                                        >
                                            <SelectTrigger className="h-11 w-full text-base">
                                                <SelectValue placeholder="Tampilkan logo?" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Ya</SelectItem>
                                                <SelectItem value="0">Tidak</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Tampilkan Nomor Halaman</Label>
                                        <Select
                                            value={form.show_page_number}
                                            onValueChange={(value) => setForm((prev) => ({ ...prev, show_page_number: value }))}
                                        >
                                            <SelectTrigger className="h-11 w-full text-base">
                                                <SelectValue placeholder="Tampilkan nomor halaman?" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Ya</SelectItem>
                                                <SelectItem value="0">Tidak</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="logo_file" className="text-sm font-semibold">Upload Logo</Label>
                                    <Input
                                        id="logo_file"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="h-11 text-base"
                                        onChange={(event) => {
                                            const file = event.target.files?.[0] ?? null;
                                            setSelectedLogoFile(file);
                                            if (file) {
                                                setRemoveLogo(false);
                                            }
                                        }}
                                    />
                                    <p className="text-xs text-slate-500">Format: JPG/PNG/WEBP, maksimal 2MB.</p>
                                    {setting.logo_url && !removeLogo && (
                                        <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                                            <img src={setting.logo_url} alt="Logo aktif" className="h-12 w-12 rounded object-contain" />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-xs text-slate-600">{setting.logo_url}</p>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="h-9"
                                                onClick={() => {
                                                    setSelectedLogoFile(null);
                                                    setRemoveLogo(true);
                                                }}
                                            >
                                                Hapus Logo
                                            </Button>
                                        </div>
                                    )}
                                    {selectedLogoFile && (
                                        <p className="text-xs text-slate-600">File dipilih: {selectedLogoFile.name}</p>
                                    )}
                                    {removeLogo && !selectedLogoFile && (
                                        <p className="text-xs text-amber-600">Logo akan dihapus saat setting disimpan.</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="header_title" className="text-sm font-semibold">Judul Header (Matriks)</Label>
                                    <Input
                                        id="header_title"
                                        className="h-11 text-base"
                                        value={form.header_title}
                                        onChange={(event) => setForm((prev) => ({ ...prev, header_title: event.target.value }))}
                                        placeholder="Lembar E-Raport TK/PAUD"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="header_subtitle" className="text-sm font-semibold">Subjudul Header (Matriks)</Label>
                                    <Input
                                        id="header_subtitle"
                                        className="h-11 text-base"
                                        value={form.header_subtitle}
                                        onChange={(event) => setForm((prev) => ({ ...prev, header_subtitle: event.target.value }))}
                                        placeholder="Nama sekolah / unit"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="narrative_title" className="text-sm font-semibold">Judul Laporan (Naratif)</Label>
                                    <Input
                                        id="narrative_title"
                                        className="h-11 text-base"
                                        value={form.narrative_title}
                                        onChange={(event) => setForm((prev) => ({ ...prev, narrative_title: event.target.value }))}
                                        placeholder="Laporan Perkembangan Peserta Didik"
                                    />
                                </div>
                            </section>

                            <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:p-5">
                                <p className="text-sm leading-6 text-slate-700">
                                    Konfigurasi aktif saat ini: kertas <span className="font-semibold">{setting.paper_size}</span>, orientasi <span className="font-semibold">{setting.orientation}</span>, format default <span className="font-semibold">{setting.default_print_format}</span>, tema <span className="font-semibold">{setting.print_theme === 'sky' ? 'Biru Langit + Awan' : 'Polos'}</span>.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" className="h-11 px-4" onClick={() => void fetchSetting()}>
                                        {isLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-1 h-4 w-4" />}
                                        Refresh Data
                                    </Button>
                                    <Button type="submit" className="h-11 bg-sky-600 px-4 text-white hover:bg-sky-700" disabled={isSaving}>
                                        {isSaving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                                        Simpan Setting E-Raport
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

EraportSettingPage.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Setting E-Raport',
            href: props.currentTeam ? `/${props.currentTeam.slug}/master/setting-eraport` : '/master/setting-eraport',
        },
    ],
});
