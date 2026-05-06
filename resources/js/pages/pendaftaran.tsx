import { Head, Link, router, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { dashboard, login } from '@/routes';
import { AlertCircle, CheckCircle2, ChevronDown, Menu, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';

type SelectOption = {
    id: number;
    kode: string;
    nama: string;
};

type RegionOption = {
    code: string;
    name: string;
};

type GelombangOption = SelectOption & {
    tanggal_mulai?: string | null;
    tanggal_selesai?: string | null;
};

type ActiveTahunAjaran = {
    id: number;
    kode: string;
    nama: string;
} | null;

type PendaftaranProps = {
    gelombangPpdbOptions: GelombangOption[];
    kelasOptions: SelectOption[];
    rombelOptions: SelectOption[];
    activeTahunAjaran: ActiveTahunAjaran;
};

type AuthUser = {
    name?: string;
};

type NavChild = {
    label: string;
    href: string;
};

type NavItem = {
    label: string;
    href?: string;
    children?: NavChild[];
};

type FormData = {
    rombel_id: string;
    gelombang_ppdb_id: string;
    kelas_id: string;
    jalur_pendaftaran: string;
    nik: string;
    nama_lengkap: string;
    nama_panggilan: string;
    hobi: string;
    cita_cita: string;
    jenis_kelamin: 'L' | 'P' | '';
    tanggal_lahir: string;
    tempat_lahir: string;
    alamat: string;
    provinsi_code: string;
    provinsi_nama: string;
    kabupaten_code: string;
    kabupaten_nama: string;
    kecamatan_code: string;
    kecamatan_nama: string;
    desa_code: string;
    desa_nama: string;
    asal_sekolah_tipe: 'almultazam' | 'lainnya';
    asal_sekolah_lainnya: string;
    nama_ayah: string;
    tempat_lahir_ayah: string;
    tanggal_lahir_ayah: string;
    pekerjaan_ayah: string;
    penghasilan_ayah: string;
    pendidikan_ayah: string;
    no_hp_ayah: string;
    nama_ibu: string;
    tempat_lahir_ibu: string;
    tanggal_lahir_ibu: string;
    pekerjaan_ibu: string;
    penghasilan_ibu: string;
    pendidikan_ibu: string;
    no_hp_ibu: string;
    is_sdm_almultazam: boolean;
    sdm_status: 'ya' | 'tidak' | 'lainnya';
    sdm_unit_kerja: string;
    setuju_ketentuan: boolean;
};

type SuccessPayload = {
    pendaftar?: {
        nomor_pendaftaran?: string;
    };
    akun?: {
        username?: string;
        email?: string;
        password?: string;
    };
};

type ApiSuccessResponse = {
    success: boolean;
    message: string;
    data: SuccessPayload;
};

type ApiErrorResponse = {
    message?: string;
    errors?: Record<string, string[]>;
};

type RegionApiResponse = {
    success: boolean;
    message: string;
    data: RegionOption[];
};

const pendidikanOptions = [
    'Tidak Sekolah',
    'SD/MI',
    'SMP/MTs',
    'SMA/MA/SMK',
    'D1/D2/D3',
    'S1',
    'S2',
    'S3',
];

const pekerjaanOptions = [
    'ASN / PNS',
    'Pegawai Swasta',
    'Wiraswasta',
    'Buruh',
    'Petani / Nelayan',
    'Guru / Dosen',
    'Tenaga Medis',
    'TNI / POLRI',
    'Pensiunan',
    'Ibu Rumah Tangga',
    'Tidak Bekerja',
    'Lainnya',
];

const penghasilanOptions = [
    'Tidak Berpenghasilan',
    '< Rp500.000',
    'Rp500.000 – Rp1.000.000',
    'Rp1.000.001 – Rp2.000.000',
    'Rp2.000.001 – Rp3.000.000',
    'Rp3.000.001 – Rp5.000.000',
    'Rp5.000.001 – Rp10.000.000',
];

const navItems: NavItem[] = [
    { label: 'Beranda', href: '#hero' },
    {
        label: 'Tentang Kami',
        children: [
            { label: 'Sejarah', href: '#' },
            { label: 'Sambutan Rektor', href: '#' },
            { label: 'Struktur Organisasi', href: '#' },
            { label: 'Kampus & Fasilitas', href: '#' },
        ],
    },
    {
        label: 'Akademik',
        children: [
            { label: 'Informasi Penerimaan & Beasiswa', href: '#' },
            { label: 'Kalender Akademik', href: '#' },
        ],
    },
    { label: 'Alumni', href: '#' },
    { label: 'Kontak', href: '#footer' },
];

const normalizeCode = (value: string): string => String(value ?? '').trim();

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') {
        return null;
    }

    const row = document.cookie
        .split('; ')
        .find((item) => item.startsWith(`${name}=`));

    return row ? row.split('=')[1] ?? null : null;
}

function getCsrfHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };

    const csrfMeta = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');

    if (csrfMeta) {
        headers['X-CSRF-TOKEN'] = csrfMeta;
    }

    const xsrfCookie = getCookie('XSRF-TOKEN');
    if (xsrfCookie) {
        headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie);
    }

    return headers;
}

async function ensureCsrfCookie(): Promise<void> {
    await fetch('/sanctum/csrf-cookie', {
        method: 'GET',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
    });
}

const initialFormData: FormData = {
    rombel_id: '',
    gelombang_ppdb_id: '',
    kelas_id: '',
    jalur_pendaftaran: '',
    nik: '',
    nama_lengkap: '',
    nama_panggilan: '',
    hobi: '',
    cita_cita: '',
    jenis_kelamin: '',
    tanggal_lahir: '',
    tempat_lahir: '',
    alamat: '',
    provinsi_code: '',
    provinsi_nama: '',
    kabupaten_code: '',
    kabupaten_nama: '',
    kecamatan_code: '',
    kecamatan_nama: '',
    desa_code: '',
    desa_nama: '',
    asal_sekolah_tipe: 'almultazam',
    asal_sekolah_lainnya: '',
    nama_ayah: '',
    tempat_lahir_ayah: '',
    tanggal_lahir_ayah: '',
    pekerjaan_ayah: '',
    penghasilan_ayah: '',
    pendidikan_ayah: '',
    no_hp_ayah: '',
    nama_ibu: '',
    tempat_lahir_ibu: '',
    tanggal_lahir_ibu: '',
    pekerjaan_ibu: '',
    penghasilan_ibu: '',
    pendidikan_ibu: '',
    no_hp_ibu: '',
    is_sdm_almultazam: false,
    sdm_status: 'tidak',
    sdm_unit_kerja: '',
    setuju_ketentuan: false,
};

export default function Pendaftaran({
    gelombangPpdbOptions,
    kelasOptions,
    rombelOptions,
}: PendaftaranProps) {
    const { auth, currentTeam } = usePage<{
        auth: { user?: AuthUser | null };
        currentTeam?: { slug: string } | null;
    }>().props;
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';
    const [data, setData] = useState<FormData>(initialFormData);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [isRedirecting, setIsRedirecting] = useState(false);
    const [serverMessage, setServerMessage] = useState<string | null>(null);
    const [successData, setSuccessData] = useState<SuccessPayload | null>(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [provinceOptions, setProvinceOptions] = useState<RegionOption[]>([]);
    const [cityOptions, setCityOptions] = useState<RegionOption[]>([]);
    const [districtOptions, setDistrictOptions] = useState<RegionOption[]>([]);
    const [villageOptions, setVillageOptions] = useState<RegionOption[]>([]);
    const [loadedRombelOptions, setLoadedRombelOptions] = useState<SelectOption[]>([]);
    const formRef = useRef<HTMLFormElement>(null);
    const activeRombelOptions = loadedRombelOptions.length > 0 ? loadedRombelOptions : rombelOptions;
    const hasOptions = activeRombelOptions.length > 0 && gelombangPpdbOptions.length > 0;
    const openedGelombang = gelombangPpdbOptions[0] ?? null;

    useEffect(() => {
        if (openedGelombang) {
            setData((prev) => ({ ...prev, gelombang_ppdb_id: String(openedGelombang.id) }));
        }
    }, [openedGelombang]);

    useEffect(() => {
        if (rombelOptions.length > 0) {
            setLoadedRombelOptions(rombelOptions);
            return;
        }

        void (async () => {
            try {
                const response = await fetch('/api/v1/master/rombels?per_page=100&page=1', {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                });

                if (!response.ok) {
                    return;
                }

                const result = (await response.json()) as { data: SelectOption[] };
                setLoadedRombelOptions(result.data ?? []);
            } catch {
                // ignore errors silently
            }
        })();
    }, [rombelOptions]);

    const fetchRegionOptions = async (url: string): Promise<RegionOption[]> => {
        const response = await fetch(url, {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });

        if (!response.ok) {
            return [];
        }

        const result = (await response.json()) as RegionApiResponse;
        if (!Array.isArray(result.data)) {
            return [];
        }

        return result.data
            .map((item) => ({
                code: normalizeCode(item.code),
                name: String(item.name ?? '').trim(),
            }))
            .filter((item) => item.code !== '');
    };

    useEffect(() => {
        void (async () => {
            const options = await fetchRegionOptions('/api/v1/ppdb/regions/provinces');
            setProvinceOptions(options);
        })();
    }, []);

    useEffect(() => {
        if (!data.provinsi_code) {
            setCityOptions([]);
            setDistrictOptions([]);
            setVillageOptions([]);
            return;
        }

        void (async () => {
            const options = await fetchRegionOptions(`/api/v1/ppdb/regions/cities?province_code=${data.provinsi_code}`);
            setCityOptions(options);
        })();
    }, [data.provinsi_code]);

    useEffect(() => {
        if (!data.kabupaten_code) {
            setDistrictOptions([]);
            setVillageOptions([]);
            return;
        }

        void (async () => {
            const options = await fetchRegionOptions(`/api/v1/ppdb/regions/districts?city_code=${data.kabupaten_code}`);
            setDistrictOptions(options);
        })();
    }, [data.kabupaten_code]);

    useEffect(() => {
        const districtCode = normalizeCode(data.kecamatan_code);

        if (!districtCode || districtCode.length !== 6) {
            setVillageOptions([]);
            return;
        }

        void (async () => {
            const options = await fetchRegionOptions(
                `/api/v1/ppdb/regions/villages?district_code=${encodeURIComponent(districtCode)}`,
            );
            setVillageOptions(options);
        })();
    }, [data.kecamatan_code]);

    const setField = <K extends keyof FormData>(key: K, value: FormData[K]) => {
        setData((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => {
            if (!(key in prev)) {
                return prev;
            }

            const next = { ...prev };
            delete next[key];
            return next;
        });
    };

    const setFieldError = (key: keyof FormData, message: string | null) => {
        setErrors((prev) => {
            const next = { ...prev };
            if (message && message.trim() !== '') {
                next[key] = message;
            } else {
                delete next[key];
            }
            return next;
        });
    };

    const handleFieldBlur = (key: keyof FormData) => {
        if (key === 'nik') {
            const nik = data.nik.trim();
            setFieldError('nik', nik !== '' && nik.length !== 16 ? 'NIK harus terdiri dari 16 digit angka.' : null);
            return;
        }

        if (key === 'no_hp_ayah') {
            setFieldError(
                'no_hp_ayah',
                /^\d{12,20}$/.test(data.no_hp_ayah.trim())
                    ? null
                    : 'No. HP Ayah harus angka saja dengan panjang minimal 12 digit.',
            );
            return;
        }

        if (key === 'no_hp_ibu') {
            setFieldError(
                'no_hp_ibu',
                /^\d{12,20}$/.test(data.no_hp_ibu.trim())
                    ? null
                    : 'No. HP Ibu harus angka saja dengan panjang minimal 12 digit.',
            );
            return;
        }

        const requiredTextFields: Array<keyof FormData> = [
            'nama_lengkap',
            'nama_ayah',
            'nama_ibu',
            'tempat_lahir',
            'tanggal_lahir',
            'alamat',
        ];
        if (requiredTextFields.includes(key)) {
            const value = String(data[key] ?? '').trim();
            const labels: Partial<Record<keyof FormData, string>> = {
                nama_lengkap: 'Nama lengkap',
                nama_ayah: 'Nama ayah',
                nama_ibu: 'Nama ibu',
                tempat_lahir: 'Tempat lahir',
                tanggal_lahir: 'Tanggal lahir',
                alamat: 'Alamat',
            };
            setFieldError(key, value === '' ? `${labels[key] ?? 'Field'} wajib diisi.` : null);
        }
    };

    const focusFirstErrorField = (errorKeys: string[]) => {
        const firstErrorKey = errorKeys[0];
        if (!firstErrorKey) {
            return;
        }

        requestAnimationFrame(() => {
            const target = document.getElementById(firstErrorKey);
            if (!target) {
                return;
            }

            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if ('focus' in target && typeof target.focus === 'function') {
                target.focus();
            }
        });
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const clientErrors: Record<string, string> = {};

        if (!data.setuju_ketentuan) {
            clientErrors.setuju_ketentuan = 'Anda harus menyetujui ketentuan sebelum mengirim formulir.';
        }

        if (!data.rombel_id) {
            clientErrors.rombel_id = 'Rombel wajib dipilih.';
        }

        if (data.asal_sekolah_tipe === 'lainnya' && !data.asal_sekolah_lainnya.trim()) {
            clientErrors.asal_sekolah_lainnya = 'Asal sekolah wajib diisi jika memilih sekolah lainnya.';
        }

        if (data.is_sdm_almultazam && !data.sdm_unit_kerja.trim()) {
            clientErrors.sdm_unit_kerja = 'Posisi/unit kerja wajib diisi jika ayah/ibu bekerja di Al-Multazam.';
        }

        if (!data.provinsi_code) {
            clientErrors.provinsi_code = 'Provinsi wajib dipilih.';
        }

        if (!data.kabupaten_code) {
            clientErrors.kabupaten_code = 'Kabupaten/kota wajib dipilih.';
        }

        if (!data.kecamatan_code) {
            clientErrors.kecamatan_code = 'Kecamatan wajib dipilih.';
        }

        if (!data.desa_code) {
            clientErrors.desa_code = 'Desa/Kelurahan wajib dipilih.';
        }

        if (data.nik.trim() !== '' && data.nik.trim().length !== 16) {
            clientErrors.nik = 'NIK harus terdiri dari 16 digit angka.';
        }

        if (!/^\d{12,20}$/.test(data.no_hp_ayah.trim())) {
            clientErrors.no_hp_ayah = 'No. HP Ayah harus angka saja dengan panjang minimal 12 digit.';
        }

        if (!/^\d{12,20}$/.test(data.no_hp_ibu.trim())) {
            clientErrors.no_hp_ibu = 'No. HP Ibu harus angka saja dengan panjang minimal 12 digit.';
        }

        if (Object.keys(clientErrors).length > 0) {
            setErrors(clientErrors);
            setServerMessage('Periksa kembali data yang wajib diisi.');
            if (clientErrors.setuju_ketentuan) {
                setConfirmDialogOpen(true);
            } else {
                setConfirmDialogOpen(false);
                focusFirstErrorField(Object.keys(clientErrors));
            }
            return;
        }

        setConfirmDialogOpen(false);
        setProcessing(true);
        setIsRedirecting(false);
        setErrors({});
        setServerMessage(null);
        setSuccessData(null);

        try {
            const payload = {
                ...data,
                provinsi_code: normalizeCode(data.provinsi_code),
                kabupaten_code: normalizeCode(data.kabupaten_code),
                kecamatan_code: normalizeCode(data.kecamatan_code),
                desa_code: normalizeCode(data.desa_code),
                kelas_id: null,
            rombel_id: Number(data.rombel_id),
                gelombang_ppdb_id: Number(data.gelombang_ppdb_id),
                jalur_pendaftaran: data.jalur_pendaftaran || null,
                nik: data.nik || null,
                asal_sekolah_lainnya:
                    data.asal_sekolah_tipe === 'lainnya' ? data.asal_sekolah_lainnya : null,
                sdm_status: data.sdm_status,
                sdm_unit_kerja: data.is_sdm_almultazam ? data.sdm_unit_kerja : null,
            };

            await ensureCsrfCookie();

            const doSubmit = async (): Promise<Response> => fetch('/api/v1/ppdb/pendaftaran/submit', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    ...getCsrfHeaders(),
                },
                body: JSON.stringify(payload),
            });

            let response = await doSubmit();

            if (response.status === 419) {
                await ensureCsrfCookie();
                response = await doSubmit();
            }

            if (response.ok) {
                const contentType = response.headers.get('content-type') ?? '';
                if (!contentType.includes('application/json')) {
                    throw new Error('Respons server tidak valid (bukan JSON).');
                }

                const result = (await response.json()) as ApiSuccessResponse;

                const autoLoginUsername = result.data?.akun?.username;
                const autoLoginPassword = result.data?.akun?.password;

                if (autoLoginUsername && autoLoginPassword) {
                    router.post(
                        '/login',
                        {
                            username: autoLoginUsername,
                            password: autoLoginPassword,
                            remember: true,
                        },
                        {
                            onStart: () => {
                                setIsRedirecting(true);
                            },
                            onError: () => {
                                setIsRedirecting(false);
                                setSuccessData(result.data);
                                setServerMessage('Pendaftaran berhasil. Auto login gagal, silakan login manual melalui halaman /user.');
                                setData(initialFormData);
                            },
                        },
                    );
                    return;
                }

                setSuccessData(result.data);
                setServerMessage(result.message ?? 'Pendaftaran berhasil dikirim. Silakan login untuk melanjutkan.');
                setData(initialFormData);
                setIsRedirecting(false);
                return;
            }

            const errorContentType = response.headers.get('content-type') ?? '';
            const errorResult = errorContentType.includes('application/json')
                ? ((await response.json()) as ApiErrorResponse)
                : {};
            const nextErrors: Record<string, string> = {};
            Object.entries(errorResult.errors ?? {}).forEach(([key, value]) => {
                nextErrors[key] = value[0] ?? 'Data tidak valid.';
            });

            setErrors(nextErrors);
            if (Object.keys(nextErrors).length > 0) {
                focusFirstErrorField(Object.keys(nextErrors));
            }
            setServerMessage(
                errorResult.message
                    ?? (response.status === 419
                        ? 'Sesi keamanan berakhir. Silakan refresh halaman lalu kirim ulang.'
                        : 'Terjadi kesalahan saat mengirim formulir.'),
            );
            setIsRedirecting(false);
        } catch {
            setServerMessage('Koneksi ke server gagal. Silakan coba lagi.');
            setIsRedirecting(false);
        } finally {
            setProcessing(false);
        }
    };

    const openConfirmDialog = () => {
        if (!formRef.current?.reportValidity()) {
            return;
        }

        setConfirmDialogOpen(true);
    };

    return (
        <>
            <Head title="Form Pendaftaran PPDB" />

            {(processing || isRedirecting) && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-[2px]">
                    <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
                        <div className="flex items-center gap-3">
                            <Spinner className="h-5 w-5 text-emerald-600" />
                            <div className="space-y-0.5">
                                <p className="text-[15px] font-semibold text-slate-900">
                                    {isRedirecting ? 'Mengarahkan ke dashboard...' : 'Mengirim pendaftaran...'}
                                </p>
                                <p className="text-sm text-slate-600">
                                    {isRedirecting ? 'Login berhasil, tunggu sebentar ya.' : 'Data sedang divalidasi dan disimpan.'}
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full w-full animate-pulse rounded-full bg-emerald-500" />
                        </div>
                    </div>
                </div>
            )}

            <div className="landing-root min-h-screen bg-slate-50 text-slate-900">
                <header className="sticky top-0 z-50 border-b border-white/45 bg-white/82 backdrop-blur-md shadow-[0_10px_30px_-28px_rgba(15,23,42,0.55)]">
                    <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-lg font-black tracking-tight text-slate-900"
                        >
                            <img
                                src="/images/sdit.png"
                                alt="Logo TKIT Al-Multazam"
                                className="h-9 w-9 rounded-md object-contain"
                            />
                            <span>TKIT Al-Multazam</span>
                        </Link>

                        <nav className="hidden items-center gap-1 lg:flex">
                            {navItems.map((item) => {
                                if (!item.children) {
                                    return (
                                        <Button key={item.label} asChild variant="ghost" size="sm" className="font-semibold text-slate-700">
                                            <a href={`/${item.href ?? ''}`}>{item.label}</a>
                                        </Button>
                                    );
                                }

                                return (
                                    <div
                                        key={item.label}
                                        className="relative"
                                        onMouseEnter={() => setActiveDropdown(item.label)}
                                        onMouseLeave={() => setActiveDropdown(null)}
                                    >
                                        <Button type="button" variant="ghost" size="sm" className="font-semibold text-slate-700">
                                            {item.label}
                                            <ChevronDown className="h-4 w-4" />
                                        </Button>
                                        {activeDropdown === item.label && (
                                            <div className="absolute top-full left-0 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                                                {item.children.map((child) => (
                                                    <Button key={child.label} asChild variant="ghost" className="w-full justify-start text-slate-700">
                                                        <a href={`/${child.href}`}>{child.label}</a>
                                                    </Button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </nav>

                        <div className="hidden items-center gap-2 lg:flex">
                            <Button asChild className="bg-[#00A65A] text-white hover:bg-[#00914f]">
                                <Link href={auth.user ? dashboardUrl : login()}>{auth.user ? 'Dashboard' : 'Login'}</Link>
                            </Button>
                        </div>

                        <Button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            variant="outline"
                            size="icon"
                            className="border-slate-200 bg-white lg:hidden"
                        >
                            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </Button>
                    </div>

                    {mobileOpen && (
                        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
                            <div className="space-y-1">
                                {navItems.map((item) => (
                                    <div key={item.label}>
                                        <Button asChild variant="ghost" className="w-full justify-start font-semibold text-slate-700">
                                            <a href={`/${item.href ?? ''}`}>{item.label}</a>
                                        </Button>
                                        {item.children && (
                                            <div className="ml-3 border-l border-slate-200 pl-2">
                                                {item.children.map((child) => (
                                                    <Button key={child.label} asChild variant="ghost" className="w-full justify-start text-slate-600">
                                                        <a href={`/${child.href}`}>{child.label}</a>
                                                    </Button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </header>

                <main className="px-4 py-8 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-5xl">
                        <Card className="rounded-2xl border-slate-200 shadow-md">
                            <CardHeader className="pb-4">
                                <div className="flex flex-col items-center justify-center gap-3 text-center">
                                    <img
                                        src="/images/sdit.png"
                                        alt="Logo TKIT Al-Multazam"
                                        className="h-20 w-20 rounded-lg object-contain sm:h-24 sm:w-24"
                                    />
                                    <div>
                                        <h1 className="text-xl font-black text-slate-900 sm:text-2xl">Formulir Pendaftaran Santri Baru</h1>
                                        <p className="text-sm font-medium text-slate-600 sm:text-base">TKIT Al-Multazam</p>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-6 pt-0">
                                {serverMessage && (
                                    <Alert className={successData ? 'border-emerald-300 bg-emerald-50' : 'border-amber-300 bg-amber-50'}>
                                        {successData ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <AlertCircle className="h-4 w-4 text-amber-700" />}
                                        <AlertTitle>{successData ? 'Pendaftaran Berhasil' : 'Perlu Perhatian'}</AlertTitle>
                                        <AlertDescription>{serverMessage}</AlertDescription>
                                    </Alert>
                                )}

                                {successData?.akun && (
                                    <Alert className="border-emerald-300 bg-emerald-50/70">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                                        <AlertTitle className="text-emerald-800">Informasi Akun Pendaftar</AlertTitle>
                                        <AlertDescription className="space-y-1 text-sm text-slate-700">
                                            <p>Nomor Pendaftaran: <span className="font-bold">{successData.pendaftar?.nomor_pendaftaran ?? '-'}</span></p>
                                            <p>Username: <span className="font-semibold">{successData.akun.username ?? '-'}</span></p>
                                            <p>Email: <span className="font-semibold">{successData.akun.email ?? '-'}</span></p>
                                            <p>Password Awal: <span className="font-semibold">{successData.akun.password ?? '-'}</span></p>
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {!hasOptions && (
                                    <Alert className="border-red-300 bg-red-50">
                                        <AlertCircle className="h-4 w-4 text-red-700" />
                                        <AlertTitle>Konfigurasi Pendaftaran Belum Siap</AlertTitle>
                                        <AlertDescription>
                                            Rombel atau gelombang PPDB aktif belum tersedia. Silakan hubungi admin.
                                        </AlertDescription>
                                    </Alert>
                                )}

                                <form ref={formRef} onSubmit={handleSubmit}>
                                    <div className="space-y-8 [&_[data-slot=label]]:text-[15px] [&_[data-slot=label]]:font-semibold [&_[data-slot=input]]:h-12 [&_[data-slot=input]]:px-3.5 [&_[data-slot=input]]:text-[15px] [&_[data-slot=input]]:placeholder:text-slate-400 [&_[data-slot=select-trigger]]:h-12 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:rounded-xl [&_[data-slot=select-trigger]]:border-slate-300 [&_[data-slot=select-trigger]]:bg-white [&_[data-slot=select-trigger]]:px-3.5 [&_[data-slot=select-trigger]]:text-[15px] [&_[data-slot=select-trigger]]:shadow-sm [&_[data-slot=select-trigger]]:transition-all [&_[data-slot=select-trigger]]:hover:border-slate-400 [&_[data-slot=select-trigger]]:focus-visible:border-emerald-500 [&_[data-slot=select-trigger]]:focus-visible:ring-emerald-100 [&_[data-slot=select-content]]:rounded-xl [&_[data-slot=select-content]]:border [&_[data-slot=select-content]]:border-slate-200 [&_[data-slot=select-content]]:bg-white [&_[data-slot=select-content]]:shadow-xl [&_[data-slot=select-item]]:min-h-10 [&_[data-slot=select-item]]:px-3 [&_[data-slot=select-item]]:text-[15px] [&_[data-slot=select-item][data-highlighted]]:bg-slate-100 [&_[data-slot=select-item][data-state=checked]]:bg-emerald-50 [&_[data-slot=select-item][data-state=checked]]:font-semibold [&_[data-slot=select-item][data-state=checked]]:text-emerald-800">
                                <section className="space-y-4 rounded-2xl p-4 sm:p-5">
                                    <div className="space-y-1">
                                        <h2 className="text-xl font-black text-slate-900">1. Data Pendaftaran</h2>
                                    </div>
                                   
                                    <div className="grid gap-4 md:grid-cols-1">
                                        <div className="space-y-2">
                                            <Label htmlFor="rombel_id">Rombel *</Label>
                                            <Select
                                                value={data.rombel_id}
                                                onValueChange={(value) => setField('rombel_id', value)}
                                                disabled={!hasOptions}
                                            >
                                                <SelectTrigger id="rombel_id" className="w-full">
                                                    <SelectValue placeholder="Pilih rombel" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {rombelOptions.map((item) => (
                                                        <SelectItem key={item.id} value={String(item.id)}>
                                                            {item.nama} ({item.kode})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <InputError message={errors.rombel_id} />
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4 rounded-2xl p-4 sm:p-5">
                                    <div className="space-y-1">
                                        <h2 className="text-xl font-black text-slate-900">2. Data Calon Santri</h2>
                                        <p className="text-[15px] text-slate-600">Pastikan identitas calon santri sesuai dokumen resmi.</p>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="nik">NIK (16 digit)</Label>
                                    <Input
                                        id="nik"
                                        value={data.nik}
                                        onChange={(event) => setField('nik', event.target.value.replace(/\D/g, '').slice(0, 16))}
                                        onBlur={() => handleFieldBlur('nik')}
                                        inputMode="numeric"
                                        pattern="\d{16}"
                                        maxLength={16}
                                    />
                                    <InputError message={errors.nik} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="nama_lengkap">Nama Lengkap *</Label>
                                    <Input
                                        id="nama_lengkap"
                                        value={data.nama_lengkap}
                                        onChange={(event) => setField('nama_lengkap', event.target.value)}
                                        onBlur={() => handleFieldBlur('nama_lengkap')}
                                        maxLength={150}
                                        required
                                    />
                                    <InputError message={errors.nama_lengkap} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="nama_panggilan">Nama Panggilan</Label>
                                    <Input
                                        id="nama_panggilan"
                                        value={data.nama_panggilan}
                                        onChange={(event) => setField('nama_panggilan', event.target.value)}
                                        maxLength={100}
                                    />
                                    <InputError message={errors.nama_panggilan} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="jenis_kelamin">Jenis Kelamin *</Label>
                                    <Select
                                        value={data.jenis_kelamin}
                                        onValueChange={(value: 'L' | 'P') => setField('jenis_kelamin', value)}
                                    >
                                        <SelectTrigger id="jenis_kelamin" className="w-full">
                                            <SelectValue placeholder="Pilih jenis kelamin" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="L">Laki-laki</SelectItem>
                                            <SelectItem value="P">Perempuan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.jenis_kelamin} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="tempat_lahir">Tempat Lahir *</Label>
                                    <Input
                                        id="tempat_lahir"
                                        value={data.tempat_lahir}
                                        onChange={(event) => setField('tempat_lahir', event.target.value)}
                                        onBlur={() => handleFieldBlur('tempat_lahir')}
                                        maxLength={100}
                                        required
                                    />
                                    <InputError message={errors.tempat_lahir} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="tanggal_lahir">Tanggal Lahir *</Label>
                                    <Input
                                        id="tanggal_lahir"
                                        type="date"
                                        value={data.tanggal_lahir}
                                        onChange={(event) => setField('tanggal_lahir', event.target.value)}
                                        onBlur={() => handleFieldBlur('tanggal_lahir')}
                                        required
                                    />
                                    <InputError message={errors.tanggal_lahir} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="hobi">Hobi</Label>
                                    <Input
                                        id="hobi"
                                        value={data.hobi}
                                        onChange={(event) => setField('hobi', event.target.value)}
                                        maxLength={150}
                                    />
                                    <InputError message={errors.hobi} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="cita_cita">Cita-cita</Label>
                                    <Input
                                        id="cita_cita"
                                        value={data.cita_cita}
                                        onChange={(event) => setField('cita_cita', event.target.value)}
                                        maxLength={150}
                                    />
                                    <InputError message={errors.cita_cita} />
                                </div>

                                <div className="hidden space-y-2">
                                    <Label htmlFor="asal_sekolah_tipe">Asal Sekolah *</Label>
                                    <Select
                                        value={data.asal_sekolah_tipe}
                                        onValueChange={(value: 'almultazam' | 'lainnya') => {
                                            setField('asal_sekolah_tipe', value);
                                            if (value !== 'lainnya') {
                                                setField('asal_sekolah_lainnya', '');
                                            }
                                        }}
                                    >
                                        <SelectTrigger id="asal_sekolah_tipe" className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="almultazam">Al-Multazam</SelectItem>
                                            <SelectItem value="lainnya">Sekolah Lain</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.asal_sekolah_tipe} />
                                </div>

                                {data.asal_sekolah_tipe === 'lainnya' && (
                                    <div className="hidden space-y-2 md:col-span-2">
                                        <Label htmlFor="asal_sekolah_lainnya">Nama Sekolah Asal *</Label>
                                        <Input
                                            id="asal_sekolah_lainnya"
                                            value={data.asal_sekolah_lainnya}
                                            onChange={(event) => setField('asal_sekolah_lainnya', event.target.value)}
                                            placeholder="Isi nama sekolah asal"
                                            maxLength={150}
                                        />
                                        <InputError message={errors.asal_sekolah_lainnya} />
                                    </div>
                                )}
                                    </div>
                                </section>

                                <section className="space-y-4 rounded-2xl p-4 sm:p-5">
                                    <div className="space-y-1">
                                        <h2 className="text-xl font-black text-slate-900">3. Alamat</h2>
                                        <p className="text-[15px] text-slate-600">
                                            Lengkapi alamat domisili calon santri.
                                        </p>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="provinsi_code">Provinsi *</Label>
                                    <Select
                                        value={data.provinsi_code}
                                        onValueChange={(value) => {
                                            const normalizedValue = normalizeCode(value);
                                            const selected = provinceOptions.find((item) => item.code === normalizedValue);
                                            setField('provinsi_code', normalizedValue);
                                            setField('provinsi_nama', selected?.name ?? '');
                                            setField('kabupaten_code', '');
                                            setField('kabupaten_nama', '');
                                            setField('kecamatan_code', '');
                                            setField('kecamatan_nama', '');
                                            setField('desa_code', '');
                                            setField('desa_nama', '');
                                        }}
                                    >
                                        <SelectTrigger id="provinsi_code" className="w-full">
                                            <SelectValue placeholder="Pilih provinsi" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {provinceOptions.map((item) => (
                                                <SelectItem key={item.code} value={item.code}>
                                                    {item.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.provinsi_code} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="kabupaten_code">Kabupaten/Kota *</Label>
                                    <Select
                                        value={data.kabupaten_code}
                                        onValueChange={(value) => {
                                            const normalizedValue = normalizeCode(value);
                                            const selected = cityOptions.find((item) => item.code === normalizedValue);
                                            setField('kabupaten_code', normalizedValue);
                                            setField('kabupaten_nama', selected?.name ?? '');
                                            setField('kecamatan_code', '');
                                            setField('kecamatan_nama', '');
                                            setField('desa_code', '');
                                            setField('desa_nama', '');
                                        }}
                                        disabled={!data.provinsi_code}
                                    >
                                        <SelectTrigger id="kabupaten_code" className="w-full">
                                            <SelectValue placeholder="Pilih kabupaten/kota" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {cityOptions.map((item) => (
                                                <SelectItem key={item.code} value={item.code}>
                                                    {item.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.kabupaten_code} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="kecamatan_code">Kecamatan *</Label>
                                    <Select
                                        value={data.kecamatan_code}
                                        onValueChange={(value) => {
                                            const normalizedValue = normalizeCode(value);
                                            const selected = districtOptions.find((item) => item.code === normalizedValue);
                                            setField('kecamatan_code', normalizedValue);
                                            setField('kecamatan_nama', selected?.name ?? '');
                                            setField('desa_code', '');
                                            setField('desa_nama', '');
                                        }}
                                        disabled={!data.kabupaten_code}
                                    >
                                        <SelectTrigger id="kecamatan_code" className="w-full">
                                            <SelectValue placeholder="Pilih kecamatan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {districtOptions.map((item) => (
                                                <SelectItem key={item.code} value={item.code}>
                                                    {item.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.kecamatan_code} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="desa_code">Desa/Kelurahan *</Label>
                                    <Select
                                        value={data.desa_code}
                                        onValueChange={(value) => {
                                            const normalizedValue = normalizeCode(value);
                                            const selected = villageOptions.find((item) => item.code === normalizedValue);
                                            setField('desa_code', normalizedValue);
                                            setField('desa_nama', selected?.name ?? '');
                                        }}
                                        disabled={!data.kecamatan_code}
                                    >
                                        <SelectTrigger id="desa_code" className="w-full">
                                            <SelectValue placeholder="Pilih desa/kelurahan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {villageOptions.map((item) => (
                                                <SelectItem key={item.code} value={item.code}>
                                                    {item.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.desa_code} />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="alamat">Alamat Lengkap *</Label>
                                    <textarea
                                        id="alamat"
                                        value={data.alamat}
                                        onChange={(event) => setField('alamat', event.target.value)}
                                        onBlur={() => handleFieldBlur('alamat')}
                                        className="min-h-32 w-full rounded-lg border border-input bg-white px-3.5 py-3 text-[15px] outline-none transition-colors placeholder:text-slate-400 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        placeholder="Isi alamat lengkap sesuai domisili saat ini"
                                        required
                                    />
                                    <InputError message={errors.alamat} />
                                </div>
                                    </div>
                                </section>

                                <section className="space-y-4 rounded-2xl p-4 sm:p-5">
                                    <div className="space-y-1">
                                        <h2 className="text-xl font-black text-slate-900">4. Data Orang Tua/Wali</h2>
                                        <p className="text-[15px] text-slate-600">Gunakan nomor HP aktif untuk komunikasi lanjutan.</p>
                                    </div>
                                    <div className="grid gap-6 xl:grid-cols-2">
                                        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                            <h3 className="text-lg font-black text-slate-900">Ayah</h3>
                                            <div className="space-y-2">
                                                <Label htmlFor="nama_ayah">Nama Ayah *</Label>
                                                <Input
                                                    id="nama_ayah"
                                                    value={data.nama_ayah}
                                                    onChange={(event) => setField('nama_ayah', event.target.value)}
                                                    onBlur={() => handleFieldBlur('nama_ayah')}
                                                    maxLength={150}
                                                    required
                                                />
                                                <InputError message={errors.nama_ayah} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="tempat_lahir_ayah">Tempat Lahir Ayah</Label>
                                                <Input
                                                    id="tempat_lahir_ayah"
                                                    value={data.tempat_lahir_ayah}
                                                    onChange={(event) => setField('tempat_lahir_ayah', event.target.value)}
                                                    maxLength={100}
                                                />
                                                <InputError message={errors.tempat_lahir_ayah} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="tanggal_lahir_ayah">Tanggal Lahir Ayah</Label>
                                                <Input
                                                    id="tanggal_lahir_ayah"
                                                    type="date"
                                                    value={data.tanggal_lahir_ayah}
                                                    onChange={(event) => setField('tanggal_lahir_ayah', event.target.value)}
                                                />
                                                <InputError message={errors.tanggal_lahir_ayah} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="pekerjaan_ayah">Pekerjaan Ayah</Label>
                                                <Select value={data.pekerjaan_ayah} onValueChange={(value) => setField('pekerjaan_ayah', value)}>
                                                    <SelectTrigger id="pekerjaan_ayah" className="w-full">
                                                        <SelectValue placeholder="Pilih pekerjaan" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {pekerjaanOptions.map((item) => (
                                                            <SelectItem key={item} value={item}>
                                                                {item}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={errors.pekerjaan_ayah} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="penghasilan_ayah">Penghasilan Ayah</Label>
                                                <Select value={data.penghasilan_ayah} onValueChange={(value) => setField('penghasilan_ayah', value)}>
                                                    <SelectTrigger id="penghasilan_ayah" className="w-full">
                                                        <SelectValue placeholder="Pilih rentang penghasilan" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {penghasilanOptions.map((item) => (
                                                            <SelectItem key={item} value={item}>
                                                                {item}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={errors.penghasilan_ayah} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="pendidikan_ayah">Pendidikan Ayah</Label>
                                                <Select value={data.pendidikan_ayah} onValueChange={(value) => setField('pendidikan_ayah', value)}>
                                                    <SelectTrigger id="pendidikan_ayah" className="w-full">
                                                        <SelectValue placeholder="Pilih pendidikan terakhir" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {pendidikanOptions.map((item) => (
                                                            <SelectItem key={item} value={item}>
                                                                {item}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={errors.pendidikan_ayah} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="no_hp_ayah">No. HP Ayah *</Label>
                                                <Input
                                                    id="no_hp_ayah"
                                                    value={data.no_hp_ayah}
                                                    onChange={(event) => setField('no_hp_ayah', event.target.value.replace(/\D/g, '').slice(0, 20))}
                                                    onBlur={() => handleFieldBlur('no_hp_ayah')}
                                                    inputMode="numeric"
                                                    pattern="\d{12,20}"
                                                    minLength={12}
                                                    maxLength={20}
                                                    required
                                                />
                                                <InputError message={errors.no_hp_ayah} />
                                            </div>
                                        </div>

                                        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                            <h3 className="text-lg font-black text-slate-900">Ibu</h3>
                                            <div className="space-y-2">
                                                <Label htmlFor="nama_ibu">Nama Ibu *</Label>
                                                <Input
                                                    id="nama_ibu"
                                                    value={data.nama_ibu}
                                                    onChange={(event) => setField('nama_ibu', event.target.value)}
                                                    onBlur={() => handleFieldBlur('nama_ibu')}
                                                    maxLength={150}
                                                    required
                                                />
                                                <InputError message={errors.nama_ibu} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="tempat_lahir_ibu">Tempat Lahir Ibu</Label>
                                                <Input
                                                    id="tempat_lahir_ibu"
                                                    value={data.tempat_lahir_ibu}
                                                    onChange={(event) => setField('tempat_lahir_ibu', event.target.value)}
                                                    maxLength={100}
                                                />
                                                <InputError message={errors.tempat_lahir_ibu} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="tanggal_lahir_ibu">Tanggal Lahir Ibu</Label>
                                                <Input
                                                    id="tanggal_lahir_ibu"
                                                    type="date"
                                                    value={data.tanggal_lahir_ibu}
                                                    onChange={(event) => setField('tanggal_lahir_ibu', event.target.value)}
                                                />
                                                <InputError message={errors.tanggal_lahir_ibu} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="pekerjaan_ibu">Pekerjaan Ibu</Label>
                                                <Select value={data.pekerjaan_ibu} onValueChange={(value) => setField('pekerjaan_ibu', value)}>
                                                    <SelectTrigger id="pekerjaan_ibu" className="w-full">
                                                        <SelectValue placeholder="Pilih pekerjaan" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {pekerjaanOptions.map((item) => (
                                                            <SelectItem key={item} value={item}>
                                                                {item}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={errors.pekerjaan_ibu} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="penghasilan_ibu">Penghasilan Ibu</Label>
                                                <Select value={data.penghasilan_ibu} onValueChange={(value) => setField('penghasilan_ibu', value)}>
                                                    <SelectTrigger id="penghasilan_ibu" className="w-full">
                                                        <SelectValue placeholder="Pilih rentang penghasilan" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {penghasilanOptions.map((item) => (
                                                            <SelectItem key={item} value={item}>
                                                                {item}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={errors.penghasilan_ibu} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="pendidikan_ibu">Pendidikan Ibu</Label>
                                                <Select value={data.pendidikan_ibu} onValueChange={(value) => setField('pendidikan_ibu', value)}>
                                                    <SelectTrigger id="pendidikan_ibu" className="w-full">
                                                        <SelectValue placeholder="Pilih pendidikan terakhir" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {pendidikanOptions.map((item) => (
                                                            <SelectItem key={item} value={item}>
                                                                {item}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={errors.pendidikan_ibu} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="no_hp_ibu">No. HP Ibu *</Label>
                                                <Input
                                                    id="no_hp_ibu"
                                                    value={data.no_hp_ibu}
                                                    onChange={(event) => setField('no_hp_ibu', event.target.value.replace(/\D/g, '').slice(0, 20))}
                                                    onBlur={() => handleFieldBlur('no_hp_ibu')}
                                                    inputMode="numeric"
                                                    pattern="\d{12,20}"
                                                    minLength={12}
                                                    maxLength={20}
                                                    required
                                                />
                                                <InputError message={errors.no_hp_ibu} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="is_sdm_almultazam">Apakah ayah/ibu bekerja di Al-Multazam?</Label>
                                            <Select
                                                value={data.sdm_status}
                                                onValueChange={(value) => {
                                                    const status = value as 'ya' | 'tidak' | 'lainnya';
                                                    const isSdm = status === 'ya';
                                                    setField('sdm_status', status);
                                                    setField('is_sdm_almultazam', isSdm);
                                                    if (!isSdm) {
                                                        setField('sdm_unit_kerja', '');
                                                    }
                                                }}
                                            >
                                                <SelectTrigger id="is_sdm_almultazam" className="w-full">
                                                    <SelectValue placeholder="Pilih jawaban" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="tidak">Tidak</SelectItem>
                                                    <SelectItem value="ya">Ya</SelectItem>
                                                    <SelectItem value="lainnya">Lainnya (Kebijakan)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <InputError message={errors.is_sdm_almultazam} />
                                        </div>

                                        {data.is_sdm_almultazam && (
                                            <div className="space-y-2">
                                                <Label htmlFor="sdm_unit_kerja">Posisi / Unit Kerja di Al-Multazam *</Label>
                                                <Input
                                                    id="sdm_unit_kerja"
                                                    value={data.sdm_unit_kerja}
                                                    onChange={(event) => setField('sdm_unit_kerja', event.target.value)}
                                                    placeholder="Contoh: Guru SD, Staf TU, Keuangan, dll."
                                                    maxLength={150}
                                                />
                                                <InputError message={errors.sdm_unit_kerja} />
                                            </div>
                                        )}
                                    </div>
                                </section>

                                <div className="flex flex-col gap-3 px-4 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
                                    <Button
                                        type="button"
                                        onClick={openConfirmDialog}
                                        disabled={processing || !hasOptions}
                                        className="h-12 w-full bg-[#00A65A] text-[15px] font-semibold text-white hover:bg-[#00914f] sm:w-auto sm:min-w-48"
                                    >
                                        {processing ? <Spinner className="mr-1" /> : null}
                                        {processing ? 'Mengirim...' : 'Kirim Pendaftaran'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setData(initialFormData)}
                                        disabled={processing}
                                        className="h-12 w-full px-5 text-[15px] font-semibold sm:w-auto"
                                    >
                                        Reset Form
                                    </Button>
                                </div>
                                    </div>
                                </form>

                                <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                                    <DialogContent className="w-[calc(100vw-2rem)] rounded-2xl border-slate-200 p-0 sm:max-w-lg">
                                        <DialogHeader className="space-y-2 border-b border-slate-100 px-5 pt-5 pb-4">
                                            <DialogTitle className="text-lg font-bold text-slate-900">Konfirmasi Pendaftaran</DialogTitle>
                                            <DialogDescription className="text-[15px] text-slate-600">
                                                Pastikan seluruh data sudah benar sebelum pendaftaran dikirim.
                                            </DialogDescription>
                                        </DialogHeader>

                                        <div className="space-y-3 px-5 py-4">
                                            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                <Checkbox
                                                    id="setuju_ketentuan_modal"
                                                    checked={data.setuju_ketentuan}
                                                    onCheckedChange={(checked) => setField('setuju_ketentuan', Boolean(checked))}
                                                    className="mt-0.5"
                                                />
                                                <Label htmlFor="setuju_ketentuan_modal" className="text-[15px] leading-relaxed font-medium text-slate-800">
                                                    Saya menyatakan data yang diisikan benar dan siap diverifikasi oleh panitia PPDB.
                                                </Label>
                                            </div>
                                            <InputError message={errors.setuju_ketentuan} />
                                        </div>

                                        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => setConfirmDialogOpen(false)}
                                                disabled={processing}
                                                className="h-11 w-full sm:w-auto"
                                            >
                                                Batal
                                            </Button>
                                            <Button
                                                type="button"
                                                onClick={() => formRef.current?.requestSubmit()}
                                                disabled={processing || !hasOptions}
                                                className="h-11 w-full bg-[#00A65A] text-white hover:bg-[#00914f] sm:w-auto"
                                            >
                                                {processing ? <Spinner className="mr-1" /> : null}
                                                {isRedirecting ? 'Mengarahkan...' : processing ? 'Mengirim...' : 'Ya, Kirim Pendaftaran'}
                                            </Button>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </div>
        </>
    );
}
