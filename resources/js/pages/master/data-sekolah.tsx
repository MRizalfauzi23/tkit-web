import { Head } from '@inertiajs/react';
import { Loader2, RefreshCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboard } from '@/routes';

type SchoolProfilePayload = {
    school_name: string;
    school_short_name: string;
    app_name: string;
    principal_name: string;
    address: string;
    postal_code: string;
    phone: string;
    email: string;
    school_header_url: string | null;
    district_logo_url: string | null;
    school_logo_url: string | null;
    stamp_url: string | null;
};

type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};

type Props = {
    currentTeam?: { slug: string } | null;
    school_profile: SchoolProfilePayload;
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

export default function DataSekolahPage({ school_profile: initialProfile }: Props) {
    const [profile, setProfile] = useState<SchoolProfilePayload>(initialProfile);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [form, setForm] = useState({
        school_name: initialProfile.school_name ?? '',
        school_short_name: initialProfile.school_short_name ?? '',
        app_name: initialProfile.app_name ?? '',
        principal_name: initialProfile.principal_name ?? '',
        address: initialProfile.address ?? '',
        postal_code: initialProfile.postal_code ?? '',
        phone: initialProfile.phone ?? '',
        email: initialProfile.email ?? '',
    });

    const [schoolHeaderFile, setSchoolHeaderFile] = useState<File | null>(null);
    const [districtLogoFile, setDistrictLogoFile] = useState<File | null>(null);
    const [schoolLogoFile, setSchoolLogoFile] = useState<File | null>(null);
    const [stampFile, setStampFile] = useState<File | null>(null);

    const [removeSchoolHeader, setRemoveSchoolHeader] = useState(false);
    const [removeDistrictLogo, setRemoveDistrictLogo] = useState(false);
    const [removeSchoolLogo, setRemoveSchoolLogo] = useState(false);
    const [removeStamp, setRemoveStamp] = useState(false);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/v1/master/settings/school-profile', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
            });

            const payload = (await response.json()) as ApiResponse<SchoolProfilePayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal memuat data sekolah.',
                );
            }

            setProfile(payload.data);
            setForm({
                school_name: payload.data.school_name ?? '',
                school_short_name: payload.data.school_short_name ?? '',
                app_name: payload.data.app_name ?? '',
                principal_name: payload.data.principal_name ?? '',
                address: payload.data.address ?? '',
                postal_code: payload.data.postal_code ?? '',
                phone: payload.data.phone ?? '',
                email: payload.data.email ?? '',
            });

            setSchoolHeaderFile(null);
            setDistrictLogoFile(null);
            setSchoolLogoFile(null);
            setStampFile(null);
            setRemoveSchoolHeader(false);
            setRemoveDistrictLogo(false);
            setRemoveSchoolLogo(false);
            setRemoveStamp(false);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data sekolah.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void fetchProfile();
    }, []);

    const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSaving(true);

        try {
            const body = new FormData();
            body.append('_method', 'PUT');
            body.append('school_name', form.school_name.trim());
            body.append('school_short_name', form.school_short_name.trim());
            body.append('app_name', form.app_name.trim());
            body.append('principal_name', form.principal_name.trim());
            body.append('address', form.address.trim());
            body.append('postal_code', form.postal_code.trim());
            body.append('phone', form.phone.trim());
            body.append('email', form.email.trim());
            body.append('remove_school_header', removeSchoolHeader ? '1' : '0');
            body.append('remove_district_logo', removeDistrictLogo ? '1' : '0');
            body.append('remove_school_logo', removeSchoolLogo ? '1' : '0');
            body.append('remove_stamp', removeStamp ? '1' : '0');

            if (schoolHeaderFile) {
                body.append('school_header_file', schoolHeaderFile);
            }

            if (districtLogoFile) {
                body.append('district_logo_file', districtLogoFile);
            }

            if (schoolLogoFile) {
                body.append('school_logo_file', schoolLogoFile);
            }

            if (stampFile) {
                body.append('stamp_file', stampFile);
            }

            const response = await fetch('/api/v1/master/settings/school-profile', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
                },
                body,
            });

            const payload = (await response.json()) as ApiResponse<SchoolProfilePayload> | { message?: string };
            if (!response.ok || !('success' in payload) || payload.success !== true) {
                throw new Error(
                    'message' in payload && typeof payload.message === 'string'
                        ? payload.message
                        : 'Gagal menyimpan data sekolah.',
                );
            }

            setProfile(payload.data);
            setSchoolHeaderFile(null);
            setDistrictLogoFile(null);
            setSchoolLogoFile(null);
            setStampFile(null);
            setRemoveSchoolHeader(false);
            setRemoveDistrictLogo(false);
            setRemoveSchoolLogo(false);
            setRemoveStamp(false);

            toast.success(payload.message);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Gagal menyimpan data sekolah.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <Head title="Data Sekolah" />

            <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
                <form onSubmit={handleSave} className="w-full">
                    <Card className="admin-card overflow-hidden border-slate-200 shadow-sm">
                        <CardHeader className="border-b border-slate-200 bg-slate-50/70 pb-4">
                            <CardTitle className="text-lg font-semibold text-slate-900">Data Sekolah</CardTitle>
                            <p className="text-sm text-slate-600">
                                Kelola identitas sekolah untuk keperluan tampilan aplikasi, dokumen, dan administrasi.
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-5 p-4 text-base text-slate-700 md:p-6">
                            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-5">
                                <h3 className="text-base font-semibold text-slate-900">Informasi Utama</h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="school_name" className="text-sm font-semibold">Nama Sekolah</Label>
                                        <Input
                                            id="school_name"
                                            className="h-11 text-base"
                                            value={form.school_name}
                                            onChange={(event) => setForm((prev) => ({ ...prev, school_name: event.target.value }))}
                                            placeholder="Contoh: TKIT Al-Multazam"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="school_short_name" className="text-sm font-semibold">Nama Singkat Sekolah</Label>
                                        <Input
                                            id="school_short_name"
                                            className="h-11 text-base"
                                            value={form.school_short_name}
                                            onChange={(event) => setForm((prev) => ({ ...prev, school_short_name: event.target.value }))}
                                            placeholder="Contoh: TKIT AM"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="app_name" className="text-sm font-semibold">Nama Aplikasi</Label>
                                        <Input
                                            id="app_name"
                                            className="h-11 text-base"
                                            value={form.app_name}
                                            onChange={(event) => setForm((prev) => ({ ...prev, app_name: event.target.value }))}
                                            placeholder="Contoh: Portal PPDB TKIT"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="principal_name" className="text-sm font-semibold">Kepala Sekolah</Label>
                                        <Input
                                            id="principal_name"
                                            className="h-11 text-base"
                                            value={form.principal_name}
                                            onChange={(event) => setForm((prev) => ({ ...prev, principal_name: event.target.value }))}
                                            placeholder="Nama kepala sekolah"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-sm font-semibold">Alamat</Label>
                                    <Input
                                        id="address"
                                        className="h-11 text-base"
                                        value={form.address}
                                        onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
                                        placeholder="Alamat sekolah"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="postal_code" className="text-sm font-semibold">Kode Pos</Label>
                                        <Input
                                            id="postal_code"
                                            className="h-11 text-base"
                                            value={form.postal_code}
                                            onChange={(event) => setForm((prev) => ({ ...prev, postal_code: event.target.value }))}
                                            placeholder="Kode pos"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-sm font-semibold">Telepon</Label>
                                        <Input
                                            id="phone"
                                            className="h-11 text-base"
                                            value={form.phone}
                                            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                                            placeholder="Nomor telepon"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            className="h-11 text-base"
                                            value={form.email}
                                            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                                            placeholder="Email sekolah"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-5">
                                <h3 className="text-base font-semibold text-slate-900">Identitas Visual</h3>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="school_header_file" className="text-sm font-semibold">Kop Sekolah</Label>
                                        <Input
                                            id="school_header_file"
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="h-11 text-base"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0] ?? null;
                                                setSchoolHeaderFile(file);
                                                if (file) {
                                                    setRemoveSchoolHeader(false);
                                                }
                                            }}
                                        />
                                        <p className="text-xs text-slate-500">Format: JPG/PNG/WEBP, maksimal 4MB.</p>
                                        {profile.school_header_url && !removeSchoolHeader && !schoolHeaderFile && (
                                            <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                                                <img src={profile.school_header_url} alt="Kop sekolah aktif" className="h-24 w-full rounded object-contain" />
                                                <Button type="button" variant="outline" className="h-9" onClick={() => setRemoveSchoolHeader(true)}>
                                                    Hapus Kop Sekolah
                                                </Button>
                                            </div>
                                        )}
                                        {schoolHeaderFile && <p className="text-xs text-slate-600">File dipilih: {schoolHeaderFile.name}</p>}
                                        {removeSchoolHeader && !schoolHeaderFile && <p className="text-xs text-amber-600">Kop sekolah akan dihapus saat disimpan.</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="district_logo_file" className="text-sm font-semibold">Logo Dinas</Label>
                                        <Input
                                            id="district_logo_file"
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="h-11 text-base"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0] ?? null;
                                                setDistrictLogoFile(file);
                                                if (file) {
                                                    setRemoveDistrictLogo(false);
                                                }
                                            }}
                                        />
                                        <p className="text-xs text-slate-500">Format: JPG/PNG/WEBP, maksimal 2MB.</p>
                                        {profile.district_logo_url && !removeDistrictLogo && !districtLogoFile && (
                                            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                                                <img src={profile.district_logo_url} alt="Logo dinas aktif" className="h-12 w-12 rounded object-contain" />
                                                <Button type="button" variant="outline" className="h-9" onClick={() => setRemoveDistrictLogo(true)}>
                                                    Hapus Logo Dinas
                                                </Button>
                                            </div>
                                        )}
                                        {districtLogoFile && <p className="text-xs text-slate-600">File dipilih: {districtLogoFile.name}</p>}
                                        {removeDistrictLogo && !districtLogoFile && <p className="text-xs text-amber-600">Logo dinas akan dihapus saat disimpan.</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="school_logo_file" className="text-sm font-semibold">Logo Sekolah</Label>
                                        <Input
                                            id="school_logo_file"
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="h-11 text-base"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0] ?? null;
                                                setSchoolLogoFile(file);
                                                if (file) {
                                                    setRemoveSchoolLogo(false);
                                                }
                                            }}
                                        />
                                        <p className="text-xs text-slate-500">Format: JPG/PNG/WEBP, maksimal 2MB.</p>
                                        {profile.school_logo_url && !removeSchoolLogo && !schoolLogoFile && (
                                            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                                                <img src={profile.school_logo_url} alt="Logo sekolah aktif" className="h-12 w-12 rounded object-contain" />
                                                <Button type="button" variant="outline" className="h-9" onClick={() => setRemoveSchoolLogo(true)}>
                                                    Hapus Logo Sekolah
                                                </Button>
                                            </div>
                                        )}
                                        {schoolLogoFile && <p className="text-xs text-slate-600">File dipilih: {schoolLogoFile.name}</p>}
                                        {removeSchoolLogo && !schoolLogoFile && <p className="text-xs text-amber-600">Logo sekolah akan dihapus saat disimpan.</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="stamp_file" className="text-sm font-semibold">Stempel</Label>
                                        <Input
                                            id="stamp_file"
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="h-11 text-base"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0] ?? null;
                                                setStampFile(file);
                                                if (file) {
                                                    setRemoveStamp(false);
                                                }
                                            }}
                                        />
                                        <p className="text-xs text-slate-500">Format: JPG/PNG/WEBP, maksimal 2MB.</p>
                                        {profile.stamp_url && !removeStamp && !stampFile && (
                                            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                                                <img src={profile.stamp_url} alt="Stempel aktif" className="h-12 w-12 rounded object-contain" />
                                                <Button type="button" variant="outline" className="h-9" onClick={() => setRemoveStamp(true)}>
                                                    Hapus Stempel
                                                </Button>
                                            </div>
                                        )}
                                        {stampFile && <p className="text-xs text-slate-600">File dipilih: {stampFile.name}</p>}
                                        {removeStamp && !stampFile && <p className="text-xs text-amber-600">Stempel akan dihapus saat disimpan.</p>}
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:p-5">
                                <p className="text-sm leading-6 text-slate-700">
                                    Data sekolah saat ini digunakan untuk identitas aplikasi dan aset visual dokumen.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" className="h-11 px-4" onClick={() => void fetchProfile()}>
                                        {isLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-1 h-4 w-4" />}
                                        Refresh Data
                                    </Button>
                                    <Button type="submit" className="h-11 bg-sky-600 px-4 text-white hover:bg-sky-700" disabled={isSaving}>
                                        {isSaving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                                        Simpan Data Sekolah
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

DataSekolahPage.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        {
            title: 'Data Sekolah',
            href: props.currentTeam ? `/${props.currentTeam.slug}/master/data-sekolah` : '/master/data-sekolah',
        },
    ],
});
