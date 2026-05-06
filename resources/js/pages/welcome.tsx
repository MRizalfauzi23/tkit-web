import { Head, Link, router, usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    GraduationCap,
    Laptop2,
    Menu,
    Newspaper,
    PlusCircle,
    Trophy,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Marquee } from '@/components/shadcn-space/animations/marquee';
import { dashboard, login } from '@/routes';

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

type BrandList = {
    image: string;
    lightimg: string;
    name: string;
    isSdit?: boolean;
};

type WebsiteLandingPayload = {
    settings?: {
        short_name?: string | null;
        full_name?: string | null;
        logo_url?: string | null;
        hero_background_url?: string | null;
    };
    registration_infos?: Array<{
        title: string;
        subtitle?: string | null;
        point_1?: string | null;
        point_2?: string | null;
        point_3?: string | null;
        image_url?: string | null;
    }>;
    testimonials?: Array<{
        name: string;
        role?: string | null;
        quote: string;
        image_url?: string | null;
    }>;
    facilities?: Array<{
        title: string;
        description?: string | null;
        image_url?: string | null;
        detail_url?: string | null;
    }>;
    galleries?: Array<{
        image_url: string;
        alt_text?: string | null;
    }>;
};

const navItems: NavItem[] = [
    { label: 'Beranda', href: '#hero' },
    {
        label: 'Informasi Pendaftaran',
        href: '#stats',
    },
    {
        label: 'Testimoni',
        href: '#testimonials',
    },
    { label: 'Prestasi Terbaru', href: '#' },
    { label: 'Galeri Sekolah', href: '#school-gallery' },
];

const featureCards = [
    {
        icon: GraduationCap,
        title: 'Kurikulum Islami & Karakter',
        text: 'Pembelajaran berbasis nilai-nilai islami yang membentuk akhlak, kemandirian, dan kecerdasan anak sejak dini.',
    },
    {
        icon: Laptop2,
        title: 'Pendaftaran Mudah & Online',
        text: 'Proses PPDB praktis, cepat, dan transparan yang dapat diakses kapan saja oleh orang tua.',
    },
    {
        icon: Users,
        title: 'Guru Profesional & Peduli',
        text: 'Didampingi tenaga pendidik berpengalaman yang sabar, ramah, dan berfokus pada tumbuh kembang anak.',
    },
];

const heroBackgrounds = [
    '/images/IMG_3216.jpg',
    '/images/DSC01328.jpg',
    '/images/DSC09527.jpg',
];

const baseBrands: BrandList[] = [
    {
        image: '/images/sdit.png',
        lightimg: '/images/sdit.png',
        name: 'SDIT',
        isSdit: true,
    },
    {
        image: '/images/am.jpeg',
        lightimg: '/images/am.jpeg',
        name: 'Al Multazam',
    },
];

const brandList: BrandList[] = Array.from({ length: 16 }, (_, index) => ({
    ...baseBrands[index % baseBrands.length],
    name: `${baseBrands[index % baseBrands.length].name} ${index + 1}`,
}));

const programs = [
    {
        title: 'Sentra Seni',
        text: 'Mendorong kreativitas dan ekspresi seni anak melalui berbagai kegiatan seni yang menyenangkan.',
        image:
            'https://kb-tkwonorejo.khadijah.or.id/wp-content/uploads/2021/09/sentra-seni-1.webp',
    },
    {
        title: 'Sentra Outdoor',
        text: 'Membangun kecintaan terhadap alam dan keterampilan sosial melalui aktivitas luar ruangan yang edukatif.',
        image:
            'https://www.paud.id/wp-content/uploads/2016/01/menata-ruang-luar-outdoor-paud.jpg',
    },
    {
        title: 'Sentra Ibadah',
        text: 'Membiasakan anak dengan kegiatan ibadah yang menyenangkan untuk membentuk karakter islami sejak dini.',
        image:
            'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhSFMCjsCRCv6iBBEIyjLgxJM0O6STJCrZ2ra1Fw5usEUKggrrMGqJQrdbyQMIF3mm1wXtIic0U1Blp0JdQuQ-ljchlnUjuG_HYyERnewxOLNYYcNjj3WHqON4v2LpLn7h1WX3kk5lMjHk/s1600/32.jpg',
    },
];

const parentTestimonials = [
    {
        name: 'Ibu Rina Kurniawati',
        role: 'Orang Tua Aisyah (Kelas B)',
        image:
            'https://media.geriatri.co.id/img/article/1596542943-menjadi-orang-tua-yang-bahagia-penting-lho-lansia-bahagia-flickr.jpg',
        text: 'Alhamdulillah perkembangan anak saya sangat terasa. Gurunya ramah, komunikatif, dan pembelajaran di sekolah menyenangkan.',
    },
    {
        name: 'Bapak Dedi Pratama',
        role: 'Orang Tua Naufal (Kelas A)',
        image:
            'https://images.unsplash.com/photo-1586297135537-94bc9ba060aa?auto=format&fit=crop&w=900&q=80',
        text: 'Program pembiasaan ibadah dan karakter di TKIT Al-Multazam sangat membantu kami dalam mendidik anak di rumah.',
    },
    {
        name: 'Ibu Siska Wulandari',
        role: 'Orang Tua Farah (Kelas B)',
        image:
            'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=900&q=80',
        text: 'Fasilitas belajar dan aktivitas tematiknya bagus. Anak jadi lebih percaya diri, mandiri, dan semangat berangkat sekolah.',
    },
];

const news = [
    {
        category: 'Kampus',
        title: 'TKIT Al-Multazam Luncurkan Program Beasiswa Prestasi Tahun Akademik Baru',
        desc: 'Program beasiswa baru dibuka untuk calon santri dengan prestasi akademik dan non-akademik.',
    },
    {
        category: 'Fakultas Teknologi Informasi',
        title: 'Mahasiswa FTI Kembangkan Aplikasi Smart Attendance',
        desc: 'Solusi absensi digital berbasis QR code untuk lingkungan pembelajaran hybrid.',
    },
    {
        category: 'Prodi Sistem Informasi',
        title: 'Workshop UI/UX Tingkatkan Kompetensi Mahasiswa',
        desc: 'Mahasiswa mendapatkan pembekalan desain produk digital sesuai standar industri.',
    },
    {
        category: 'HIMA Manajemen',
        title: 'Business Plan Competition Berlangsung Meriah',
        desc: 'Ajang kompetisi untuk mengasah kreativitas dan jiwa kewirausahaan mahasiswa.',
    },
];

const events = [
    {
        date: '20 Jan',
        title: 'Seminar Nasional Transformasi Digital Pendidikan',
        time: '09:00 WIB',
        place: 'Aula Utama Al-Multazam',
    },
    {
        date: '10 Feb',
        title: 'Wisuda Tahun Periode 2026',
        time: '08:00 WIB',
        place: 'Auditorium Al-Multazam',
    },
    {
        date: '05 Mar',
        title: 'Kuliah Umum AI di Dunia Industri',
        time: '13:00 WIB',
        place: 'Hybrid (Aula & Zoom)',
    },
];

const schoolGallery = [
    {
        image:
            'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
        alt: 'Kegiatan kelas bersama guru',
    },
    {
        image:
            'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80',
        alt: 'Anak-anak belajar bersama',
    },
    {
        image:
            'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=1200&q=80',
        alt: 'Aktivitas kreatif siswa di sekolah',
    },
    {
        image:
            'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=1200&q=80',
        alt: 'Kegiatan bermain edukatif',
    },
    {
        image:
            'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
        alt: 'Sesi membaca dan literasi',
    },
    {
        image:
            'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
        alt: 'Suasana belajar kolaboratif',
    },
];

const revealUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.55, ease: 'easeOut' as const },
};

function SectionTitle({ title, subtitle, className = 'mb-10' }: { title: string; subtitle: string; className?: string }) {
    return (
        <motion.div {...revealUp} className={`mx-auto max-w-3xl text-center ${className}`}>
            <h2 className="text-3xl leading-tight font-black text-slate-900 sm:text-4xl">{title}</h2>
            <p className="mt-3 text-slate-600">{subtitle}</p>
        </motion.div>
    );
}

export default function Welcome() {
    const { auth, currentTeam, website } = usePage<{
        auth: { user?: AuthUser | null };
        currentTeam?: { slug: string } | null;
        website?: WebsiteLandingPayload;
    }>().props;
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';

    const websiteShortName = website?.settings?.short_name?.trim() || 'TKIT Al-Multazam';
    const websiteFullName = website?.settings?.full_name?.trim() || 'TKIT Al-Multazam';
    const websiteLogo = website?.settings?.logo_url || '/images/sdit.png';

    const heroSlides = website?.settings?.hero_background_url
        ? [website.settings.hero_background_url]
        : heroBackgrounds;

    const registrationInfos = website?.registration_infos ?? [];
    const registrationInfo = registrationInfos[0] ?? null;
    const registrationPoints = [
        registrationInfo?.point_1,
        registrationInfo?.point_2,
        registrationInfo?.point_3,
    ].filter((item): item is string => Boolean(item && item.trim()));

    const testimonialsData = (website?.testimonials ?? []).length > 0
        ? (website?.testimonials ?? []).map((item) => ({
            name: item.name,
            role: item.role ?? '',
            text: item.quote,
            image: item.image_url || '/images/animasi.jpg',
        }))
        : parentTestimonials;

    const facilitiesData = (website?.facilities ?? []).length > 0
        ? (website?.facilities ?? []).map((item) => ({
            title: item.title,
            text: item.description ?? '',
            image: item.image_url || '/images/animasi.jpg',
            detailUrl: item.detail_url || '#',
        }))
        : programs.map((item) => ({ ...item, detailUrl: '#' }));

    const galleryData = (website?.galleries ?? []).length > 0
        ? (website?.galleries ?? []).map((item) => ({
            image: item.image_url,
            alt: item.alt_text || 'Galeri sekolah',
        }))
        : schoolGallery;

    const [mobileOpen, setMobileOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [activeHeroSlide, setActiveHeroSlide] = useState(0);
    const [activeTestimonialSlide, setActiveTestimonialSlide] = useState(0);

    const visitWithTransition = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        const docWithTransition = document as Document & {
            startViewTransition?: (updateCallback: () => void) => unknown;
        };

        if (docWithTransition.startViewTransition) {
            event.preventDefault();
            docWithTransition.startViewTransition(() => {
                router.visit(href);
            });
        }
    };

    useEffect(() => {
        if (heroSlides.length <= 1) {
            return;
        }

        const intervalId = window.setInterval(() => {
            setActiveHeroSlide((prev) => (prev + 1) % heroSlides.length);
        }, 5000);

        return () => window.clearInterval(intervalId);
    }, [heroSlides.length]);

    useEffect(() => {
        if (activeHeroSlide >= heroSlides.length) {
            setActiveHeroSlide(0);
        }
    }, [activeHeroSlide, heroSlides.length]);

    useEffect(() => {
        if (testimonialsData.length <= 1) {
            return;
        }

        const intervalId = window.setInterval(() => {
            setActiveTestimonialSlide((prev) => (prev + 1) % testimonialsData.length);
        }, 4500);

        return () => window.clearInterval(intervalId);
    }, [testimonialsData.length]);

    useEffect(() => {
        if (activeTestimonialSlide >= testimonialsData.length) {
            setActiveTestimonialSlide(0);
        }
    }, [activeTestimonialSlide, testimonialsData.length]);

    return (
        <>
            <Head title={`Portal - ${websiteShortName}`} >
                <meta
                    name="description"
                    content="Portal resmi Universitas Catur Insan Cendekia untuk informasi akademik, pendaftaran, berita kampus, dan agenda kegiatan."
                />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </Head>

            <div className="landing-root min-h-screen bg-slate-50 text-slate-900">
                <header className="sticky top-0 z-50 border-b border-white/45 bg-white/82 backdrop-blur-md shadow-[0_10px_30px_-28px_rgba(15,23,42,0.55)]">
                    <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
                        <a
                            href="#hero"
                            className="inline-flex items-center gap-2 text-lg font-black tracking-tight text-slate-900"
                        >
                            <img
                                src={websiteLogo}
                                alt={`Logo ${websiteShortName}`}
                                className="h-9 w-9 rounded-md object-contain"
                            />
                            <span>{websiteShortName}</span>
                        </a>

                        <nav className="hidden items-center gap-1 lg:flex">
                            {navItems.map((item) => {
                                if (!item.children) {
                                    return (
                                        <Button key={item.label} asChild variant="ghost" size="sm" className="font-semibold text-slate-700">
                                            <a href={item.href}>{item.label}</a>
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
                                                        <a href={child.href}>{child.label}</a>
                                                    </Button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </nav>

                        <div className="hidden items-center gap-4 lg:flex">
                            <Button asChild className="h-10 px-6 text-base font-semibold bg-[#00A65A] text-white hover:bg-[#00914f]">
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
                            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </Button>
                    </div>

                    {mobileOpen && (
                        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
                            <div className="space-y-1">
                                {navItems.map((item) => (
                                    <div key={item.label}>
                                        <Button asChild variant="ghost" className="w-full justify-start font-semibold text-slate-700">
                                            <a href={item.href ?? '#'}>{item.label}</a>
                                        </Button>
                                        {item.children && (
                                            <div className="ml-3 border-l border-slate-200 pl-2">
                                                {item.children.map((child) => (
                                                    <Button key={child.label} asChild variant="ghost" className="w-full justify-start text-slate-600">
                                                        <a href={child.href}>{child.label}</a>
                                                    </Button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 border-t border-slate-200 pt-3">
                                <Button asChild className="h-11 w-full text-base font-semibold bg-[#00A65A] text-white hover:bg-[#00914f]">
                                    <Link
                                        href={auth.user ? dashboardUrl : login()}
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        {auth.user ? 'Dashboard' : 'Login'}
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    )}
                </header>

                <main>
                    <section id="hero" className="relative overflow-hidden px-4 pt-16 pb-24 sm:px-6">
                        <div className="pointer-events-none absolute inset-0">
                            {heroSlides.map((background, index) => (
                                <img
                                    key={background}
                                    src={background}
                                    alt="Suasana kampus"
                                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                                        index === activeHeroSlide ? 'opacity-100' : 'opacity-0'
                                    }`}
                                />
                            ))}
                            <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(15,23,42,0.78)_0%,rgba(15,23,42,0.62)_48%,rgba(15,23,42,0.72)_100%)]" />
                            <div className="absolute top-[-180px] left-[-120px] h-[380px] w-[380px] rounded-full bg-[#00A65A]/26 blur-3xl" />
                            <div className="absolute right-[-120px] bottom-[-140px] h-[360px] w-[360px] rounded-full bg-cyan-300/24 blur-3xl" />
                        </div>

                        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
                            <motion.div
                                className="space-y-6"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                            >
                               
                                <h1 className="text-3xl leading-tight font-black text-white sm:text-4xl">
                                    {websiteShortName.toUpperCase()}
                                </h1>
                                <p className="max-w-2xl text-lg leading-relaxed text-white/90">
                                   Selamat datang di Penerimaan Rekrutmen Santri Baru {websiteFullName}, langkah awal untuk mengantarkan putra-putri Anda menuju pendidikan terbaik dengan proses pendaftaran yang mudah dan terintegrasi.
                                </p>
                                <div className="flex flex-wrap gap-3">
                                    <Button asChild className="h-11 rounded-xl bg-[#00A65A] px-5 text-sm font-bold text-white shadow-[0_18px_40px_-18px_rgba(0,166,90,0.9)] hover:bg-[#00914f]">
                                        <a href="/pendaftaran" onClick={(event) => visitWithTransition(event, '/pendaftaran')}>
                                            Daftar Sekarang
                                        </a>
                                    </Button>
                                </div>
                            </motion.div>

                            <motion.div
                                className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/55 p-2 shadow-[0_30px_70px_-28px_rgba(15,23,42,0.35)] backdrop-blur-xl"
                                initial={{ opacity: 0, x: 22, scale: 0.96 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                transition={{ duration: 0.65, ease: 'easeOut', delay: 0.1 }}
                            >
                                <img
                                    src="/images/hero.jpg"
                                    alt="Kampus UCIC"
                                    className="h-[360px] w-full rounded-[1.25rem] object-cover"
                                />
                            </motion.div>
                        </div>

                        <div className="relative mx-auto mt-6 flex max-w-7xl gap-2">
                            {heroSlides.map((background, index) => (
                                <span
                                    key={background}
                                    className={`h-1.5 w-10 rounded-full transition-all duration-500 ${
                                        index === activeHeroSlide ? 'bg-white' : 'bg-white/35'
                                    }`}
                                />
                            ))}
                        </div>

                        <div className="relative mx-auto mt-10 grid max-w-7xl gap-4 md:grid-cols-3">
                            {featureCards.map((card, index) => (
                                <motion.div
                                    key={card.title}
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.25 }}
                                    transition={{ duration: 0.45, delay: index * 0.08, ease: 'easeOut' }}
                                    whileHover={{ y: -6 }}
                                >
                                    <Card className="gap-0 rounded-2xl border-white/30 bg-white/10 py-0 shadow-sm backdrop-blur">
                                        <CardContent className="p-5">
                                            <card.icon className="h-6 w-6 text-emerald-200" />
                                            <h3 className="mt-3 text-lg font-black text-white">{card.title}</h3>
                                            <p className="mt-2 text-sm text-white/85">{card.text}</p>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-transparent via-slate-100/45 to-slate-100/85" />
                    </section>

                    <section aria-label="Brand marquee" className="border-y border-slate-200 bg-white py-6">
                        <Marquee className="w-full [--duration:20s] p-0" pauseOnHover>
                            {brandList.map((brand, index) => (
                                <div key={`${brand.name}-${index}`} className="flex shrink-0 items-center justify-center px-6 sm:px-8">
                                    <img
                                        src={brand.image}
                                        alt={brand.name}
                                        className={
                                            brand.isSdit
                                                ? 'h-14 w-auto object-contain dark:hidden'
                                                : 'h-10 w-40 object-contain dark:hidden'
                                        }
                                    />
                                    <img
                                        src={brand.lightimg}
                                        alt={brand.name}
                                        className={
                                            brand.isSdit
                                                ? 'hidden h-14 w-auto object-contain dark:block'
                                                : 'hidden h-10 w-40 object-contain dark:block'
                                        }
                                    />
                                </div>
                            ))}
                        </Marquee>
                    </section>

                    <section id="stats" className="relative border-b border-slate-200/80 bg-slate-100 px-4 py-16 sm:px-6">
                        <div className="mx-auto mb-6 max-w-7xl text-center">
                          <h2 className="text-2xl sm:text-4xl  font-bold tracking-tight text-gray-900">Informasi Pendaftaran</h2>
                        </div>

                        <motion.div {...revealUp}>
                        <Card className="mx-auto mt-10 grid max-w-7xl gap-8 rounded-3xl border-slate-200 bg-white p-6 py-6 lg:grid-cols-2">
                            <div className="space-y-4">
                                <h3 className="text-2xl font-black">{registrationInfo?.title || 'Tentang Pendaftaran'}</h3>
                                <p className="text-slate-600">{registrationInfo?.subtitle || 'Panduan Pendaftaran Santri Baru'}</p>
                               <div className="space-y-2">
                                    {(registrationPoints.length > 0
                                        ? registrationPoints
                                        : [
                                            'Pendaftaran untuk jenjang TKIT (TK A & TK B)',
                                            'Usia sesuai ketentuan penerimaan peserta didik',
                                            'Melengkapi dokumen administrasi yang diperlukan',
                                        ]).map((item) => (
                                        <p key={item} className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                            {item}
                                        </p>
                                    ))}
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <Button asChild className="rounded-2xl bg-[#00A65A] text-sm font-bold text-white hover:bg-slate-800">
                                        <a href="#featured-programs">Jelajahi Program</a>
                                    </Button>
                                    <Button asChild variant="outline" className="rounded-xl border-slate-300 text-sm font-bold text-slate-700">
                                        <a href="/pendaftaran" onClick={(event) => visitWithTransition(event, '/pendaftaran')}>
                                            Segera Daftar
                                        </a>
                                    </Button>
                                </div>
                            </div>
                            <div className="overflow-hidden rounded-2xl">
                                <img
                                    src={registrationInfo?.image_url || '/images/animasi.jpg'}
                                    alt={registrationInfo?.title || 'Pendaftaran TKIT'}
                                    className="h-full min-h-[200px] w-200 object-cover"
                                />
                            </div>
                        </Card>
                        </motion.div>
                    </section>

                    <section id="featured-programs" className="bg-white px-4 py-16 sm:px-6">
                        <SectionTitle
                            title="Sarana Prasarana"
                            subtitle="Menyediakan pengalaman belajar aplikatif."
                        />
                        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
                            {facilitiesData.map((program) => (
                                <Card
                                    key={program.title}
                                    className="gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white py-0 shadow-sm"
                                >
                                    <img src={program.image} alt={program.title} className="h-48 w-full object-cover" />
                                    <CardContent className="p-5">
                                        <h3 className="text-xl font-black">{program.title}</h3>
                                        <p className="mt-2 text-sm text-slate-600">{program.text}</p>
                                        <Button asChild variant="link" className="mt-4 h-auto p-0 text-sm font-bold text-slate-900">
                                            <a href={program.detailUrl || '#'} className="inline-flex items-center gap-2">
                                                Detail Program
                                                <ArrowRight className="h-4 w-4" />
                                            </a>
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    <section id="testimonials" className="border-y border-slate-200 bg-slate-100 px-4 py-16 sm:px-6">
                        <SectionTitle
                            title="Testimoni Orang Tua"
                            subtitle={`Cerita kepercayaan orang tua terhadap proses belajar dan pembinaan karakter di ${websiteShortName}.`}
                        />
                        <div className="mx-auto max-w-4xl">
                            <Card className="overflow-hidden rounded-3xl border-slate-200 bg-white py-0 shadow-sm">
                                <CardContent className="p-4 sm:p-6">
                                    <motion.div
                                        key={activeTestimonialSlide}
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.35, ease: 'easeOut' }}
                                        className="grid gap-5 lg:grid-cols-2"
                                    >
                                        <div className="overflow-hidden rounded-2xl">
                                            <img
                                                src={testimonialsData[activeTestimonialSlide].image}
                                                alt={testimonialsData[activeTestimonialSlide].name}
                                                className="h-[280px] w-full object-cover sm:h-[320px]"
                                            />
                                        </div>
                                        <div className="flex flex-col justify-center rounded-2xl bg-slate-50 p-6 text-left sm:p-8">
                                            <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
                                                "{testimonialsData[activeTestimonialSlide].text}"
                                            </p>
                                            <p className="mt-5 text-base font-black text-slate-900">
                                                {testimonialsData[activeTestimonialSlide].name}
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                {testimonialsData[activeTestimonialSlide].role}
                                            </p>
                                        </div>
                                    </motion.div>

                                    <div className="mt-8 flex items-center justify-center gap-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="h-9 w-9 rounded-full border-slate-300 bg-white"
                                            onClick={() =>
                                                setActiveTestimonialSlide((prev) =>
                                                    prev === 0 ? testimonialsData.length - 1 : prev - 1,
                                                )
                                            }
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </Button>
                                        {testimonialsData.map((item, index) => (
                                            <button
                                                key={item.name}
                                                type="button"
                                                onClick={() => setActiveTestimonialSlide(index)}
                                                className={`h-2.5 rounded-full transition-all ${
                                                    activeTestimonialSlide === index
                                                        ? 'w-8 bg-emerald-600'
                                                        : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                                                }`}
                                                aria-label={`Lihat testimoni ${index + 1}`}
                                            />
                                        ))}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="h-9 w-9 rounded-full border-slate-300 bg-white"
                                            onClick={() =>
                                                setActiveTestimonialSlide((prev) =>
                                                    (prev + 1) % testimonialsData.length,
                                                )
                                            }
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </section>

                    {/* <section className="border-y border-slate-200 bg-slate-100 px-4 py-16 sm:px-6">
                        <SectionTitle
                            title="Berita Terbaru"
                            subtitle="Informasi terbaru dari TKIT Al-Multazam."
                        />
                        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2">
                            {news.map((item) => (
                                <Card
                                    key={item.title}
                                    className="gap-0 rounded-2xl border-slate-200 bg-white py-0"
                                >
                                    <CardHeader className="gap-2 p-5 pb-2">
                                       
                                        <CardTitle className="mt-1 text-lg font-black text-slate-900">{item.title}</CardTitle>
                                        <CardDescription className="text-sm text-slate-600">{item.desc}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-5 pt-1">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                                            <Newspaper className="h-4 w-4" />
                                            Update
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section> */}

                    {/* <section id="events" className="bg-white px-4 py-16 sm:px-6">
                        <SectionTitle
                            title="Agenda & Kegiatan Mendatang"
                            subtitle="Beragam acara akademik, teknologi, dan kemahasiswaan yang mendorong kreativitas."
                        />
                        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
                            {events.map((event) => (
                                <Card
                                    key={event.title}
                                    className="gap-0 rounded-2xl border-slate-200 bg-white py-0 shadow-sm"
                                >
                                    <CardContent className="p-5">
                                        <Badge className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-slate-900">
                                            {event.date}
                                        </Badge>
                                        <h3 className="mt-3 text-lg font-black text-slate-900">{event.title}</h3>
                                        <div className="mt-3 space-y-2 text-sm text-slate-600">
                                            <p className="flex items-center gap-2">
                                                <CalendarDays className="h-4 w-4" />
                                                {event.time}
                                            </p>
                                            <p>{event.place}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section> */}

                    <section id="school-gallery" className="border-t border-slate-200 bg-slate-100 px-4 py-16 sm:px-6">
                        <SectionTitle
                            title="Galeri Sekolah"
                            subtitle={`Momen keseharian belajar, bermain, dan bertumbuh bersama di lingkungan ${websiteShortName}.`}
                        />

                        <div className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {galleryData.map((item, index) => (
                                <motion.a
                                    key={item.image}
                                    href={item.image}
                                    target="_blank"
                                    rel="noreferrer"
                                    initial={{ opacity: 0, scale: 0.96, y: 16 }}
                                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.45, delay: index * 0.08, ease: 'easeOut' }}
                                    className="group relative block overflow-hidden rounded-2xl"
                                >
                                    <img
                                        src={item.image}
                                        alt={item.alt}
                                        loading="lazy"
                                        className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-slate-900/10 transition-colors duration-300 group-hover:bg-slate-900/45" />
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                        <PlusCircle className="h-10 w-10 text-white" />
                                    </div>
                                </motion.a>
                            ))}
                        </div>
                    </section>
                </main>

                <footer id="footer" className="border-t border-slate-200 bg-slate-950 px-4 py-12 text-slate-200 sm:px-6">
                    <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
                        <div>
                            <h3 className="text-xl font-black text-white">{websiteFullName}</h3>
                            <p className="mt-3 text-sm text-slate-400">
                               Maniskidul, Kec. Jalaksana, Kabupaten Kuningan, Jawa Barat 45554
                            </p>
                            <p className="mt-3 text-sm text-slate-400">Telepon: +62 888 888 999</p>
                            <p className="text-sm text-slate-400">Email: info@paudit.ac.id</p>
                        </div>
                        <div>
                            <h4 className="text-sm font-black tracking-wide text-white uppercase">Menu Utama</h4>
                            <ul className="mt-3 space-y-2 text-sm text-slate-400">
                                <li>Pendaftaran</li>
                                <li>E-Raport</li>
                                <li>Sistem Informasi Akademik</li>
                                <li>Sistem Report</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-sm font-black tracking-wide text-white uppercase">Link Terkait</h4>
                            <ul className="mt-3 space-y-2 text-sm text-slate-400">
                                <li>SMAIT Al-Multazam</li>
                                <li>SMPIT Al-Multazam</li>
                                <li>SDIT Al-Multazam</li>
                            </ul>
                        </div>
                    </div>
                    <div className="mx-auto mt-8 max-w-7xl border-t border-slate-800 pt-6 text-xs text-slate-500">
                        © 2026 {websiteFullName} | All rights reserved.
                    </div>
                </footer>
            </div>
        </>
    );
}
