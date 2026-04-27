import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronLeft, FileCheck2, Printer } from 'lucide-react';
import { FcmBootstrap } from '@/components/fcm-bootstrap';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type RaportDetail = {
    id: number;
    narasi: string | null;
    indikator?: {
        kode?: string | null;
        indikator?: string | null;
        aspek?: {
            nama?: string | null;
        } | null;
    } | null;
    skala_capaian?: {
        kode?: string | null;
        nama?: string | null;
    } | null;
    skalaCapaian?: {
        kode?: string | null;
        nama?: string | null;
    } | null;
};

type RaportItem = {
    id: number;
    semester: number;
    status: string;
    catatan_wali_kelas: string | null;
    catatan_kepala_sekolah: string | null;
    tahun_ajaran?: { nama?: string | null } | null;
    kelas?: { nama?: string | null } | null;
    details?: RaportDetail[];
};

export default function UserRaportPage() {
    const { pendaftar, raports } = usePage().props as {
        pendaftar: {
            nomor_pendaftaran: string;
            nama_lengkap: string;
        };
        raports: RaportItem[];
    };

    return (
        <>
            <Head title="E-Raport Siswa" />
            <FcmBootstrap />

            <div className="min-h-screen bg-slate-50">
                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900">E-Raport Siswa</h1>
                            <p className="mt-1 text-sm text-slate-600">
                                {pendaftar.nama_lengkap} ({pendaftar.nomor_pendaftaran})
                            </p>
                        </div>
                        <Link
                            href="/user/dashboard"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Kembali
                        </Link>
                    </div>

                    {raports.length === 0 ? (
                        <Card className="rounded-2xl border-slate-200">
                            <CardContent className="py-10 text-center text-sm text-slate-500">
                                Raport belum dipublish oleh sekolah.
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {raports.map((raport) => (
                                <Card key={raport.id} className="rounded-2xl border-slate-200">
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle className="flex items-center gap-2 text-base text-slate-900">
                                                <FileCheck2 className="h-4 w-4 text-emerald-600" />
                                                {raport.tahun_ajaran?.nama ?? '-'} - Semester {raport.semester}
                                            </CardTitle>
                                            <Link
                                                href={`/user/raport/${raport.id}/print`}
                                                target="_blank"
                                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                <Printer className="h-3.5 w-3.5" />
                                                Cetak
                                            </Link>
                                        </div>
                                        <p className="text-xs text-slate-500">Kelas: {raport.kelas?.nama ?? '-'}</p>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {(raport.details ?? []).map((detail) => {
                                            const skala = detail.skalaCapaian ?? detail.skala_capaian;
                                            return (
                                                <div key={detail.id} className="rounded-lg border border-slate-200 p-3">
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                                                        {detail.indikator?.aspek?.nama ?? 'Aspek'}
                                                    </p>
                                                    <p className="mt-1 text-sm font-medium text-slate-900">
                                                        {detail.indikator?.indikator ?? '-'}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-600">
                                                        Skala: {skala?.kode ?? '-'} {skala?.nama ? `- ${skala.nama}` : ''}
                                                    </p>
                                                    {detail.narasi && (
                                                        <p className="mt-2 text-sm leading-relaxed text-slate-700">{detail.narasi}</p>
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {(raport.catatan_wali_kelas || raport.catatan_kepala_sekolah) && (
                                            <div className="grid gap-3 md:grid-cols-2">
                                                {raport.catatan_wali_kelas && (
                                                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Catatan Wali Kelas</p>
                                                        <p className="mt-1 text-sm text-slate-700">{raport.catatan_wali_kelas}</p>
                                                    </div>
                                                )}
                                                {raport.catatan_kepala_sekolah && (
                                                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Catatan Kepala Sekolah</p>
                                                        <p className="mt-1 text-sm text-slate-700">{raport.catatan_kepala_sekolah}</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
