import { Head, Link } from '@inertiajs/react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardPenLine, Save } from 'lucide-react';
import { FcmBootstrap } from '@/components/fcm-bootstrap';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

type Draft = {
    angket_pertanyaan_id: number;
    jawaban_value: string | null;
    jawaban_json: string[] | null;
    followup_value: string | null;
};

type Pertanyaan = {
    id: number;
    kode: string;
    label_pertanyaan: string;
    tipe_pertanyaan: 'radio' | 'text' | 'textarea' | 'checkbox' | string;
    is_required: boolean;
    opsi_jawaban: string[] | null;
    placeholder: string | null;
    help_text: string | null;
    has_followup: boolean;
    followup_label: string | null;
    followup_input_type: 'text' | 'textarea' | 'number' | string | null;
    followup_required: boolean;
};

type Section = {
    id: number;
    nama: string;
    urutan: number;
    keterangan: string | null;
    pertanyaans: Pertanyaan[];
};

type AngketFormData = {
    id: number;
    kode: string;
    nama: string;
    deskripsi: string | null;
    versi: number;
    sections: Section[];
} | null;

type AngketSession = {
    id: number;
    status_angket: string;
    is_locked: boolean;
    drafts: Draft[];
} | null;

type Props = {
    pendaftar: {
        id: number;
        nomor_pendaftaran: string;
        nama_lengkap: string;
    };
    form: AngketFormData;
    session: AngketSession;
};

function getCsrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
}

function sanitizeBankMarkerText(value: string | null): string {
    if (!value) {
        return '';
    }

    const raw = value.trim();
    const markers = ['__BANK_META__', '__BANK_CHILD__'];
    let cleaned = raw;

    for (const marker of markers) {
        const markerPos = cleaned.indexOf(marker);
        if (markerPos >= 0) {
            cleaned = cleaned.slice(0, markerPos).trim();
        }
    }

    return cleaned;
}

export default function UserAngket({ pendaftar, form, session }: Props) {
    const storageKey = form ? `ppdb-angket-draft:${pendaftar.id}:${form.id}` : null;
    const existingDraftMap = useMemo(() => {
        const map: Record<number, Draft> = {};
        for (const draft of session?.drafts ?? []) {
            map[draft.angket_pertanyaan_id] = draft;
        }
        return map;
    }, [session?.drafts]);

    const [answers, setAnswers] = useState<Record<number, string | string[]>>(() => {
        const init: Record<number, string | string[]> = {};
        Object.values(existingDraftMap).forEach((draft) => {
            init[draft.angket_pertanyaan_id] = draft.jawaban_json ?? draft.jawaban_value ?? '';
        });
        return init;
    });
    const [followups, setFollowups] = useState<Record<number, string>>(() => {
        const init: Record<number, string> = {};
        Object.values(existingDraftMap).forEach((draft) => {
            init[draft.angket_pertanyaan_id] = draft.followup_value ?? '';
        });
        return init;
    });
    const [processingDraft, setProcessingDraft] = useState(false);
    const [processingSubmit, setProcessingSubmit] = useState(false);
    const [serverMessage, setServerMessage] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [dirtySinceLastSync, setDirtySinceLastSync] = useState(false);

    if (!form) {
        return (
            <>
                <Head title="Angket Pendaftar" />
                <FcmBootstrap />
                <div className="mx-auto max-w-3xl px-4 py-10">
                    <Alert className="border-amber-300 bg-amber-50">
                        <AlertCircle className="h-4 w-4 text-amber-700" />
                        <AlertTitle>Form Angket Belum Tersedia</AlertTitle>
                        <AlertDescription>
                            Form angket aktif belum dibuat oleh admin. Silakan cek kembali nanti.
                        </AlertDescription>
                    </Alert>
                </div>
            </>
        );
    }

    const isLocked = session?.is_locked ?? false;
    const allPertanyaan = form.sections.flatMap((section) => section.pertanyaans);

    const saveDraft = async (silent = false): Promise<boolean> => {
        setProcessingDraft(true);
        if (!silent) {
            setServerMessage(null);
            setIsSuccess(false);
            setErrors({});
        }

        try {
            const csrfToken = getCsrfToken();
            const tasks = allPertanyaan.map(async (pertanyaan) => {
                const currentValue = answers[pertanyaan.id];
                const isCheckbox = pertanyaan.tipe_pertanyaan === 'checkbox';

                if (
                    (currentValue === undefined || currentValue === '' || (Array.isArray(currentValue) && currentValue.length === 0))
                    && !followups[pertanyaan.id]
                ) {
                    return;
                }

                await fetch('/api/v1/ppdb/angket/draft', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: JSON.stringify({
                        pendaftar_id: pendaftar.id,
                        angket_form_id: form.id,
                        angket_pertanyaan_id: pertanyaan.id,
                        jawaban_value: isCheckbox ? null : (Array.isArray(currentValue) ? null : currentValue || null),
                        jawaban_json: isCheckbox ? (Array.isArray(currentValue) ? currentValue : []) : null,
                        followup_value: followups[pertanyaan.id] || null,
                    }),
                });
            });

            await Promise.all(tasks);
            setDirtySinceLastSync(false);
            if (!silent) {
                setServerMessage('Draft angket berhasil disimpan.');
                setIsSuccess(true);
            }
            return true;
        } catch {
            if (!silent) {
                setServerMessage('Gagal menyimpan draft. Silakan coba lagi.');
                setIsSuccess(false);
            }
            return false;
        } finally {
            setProcessingDraft(false);
        }
    };

    useEffect(() => {
        if (!storageKey || isLocked) {
            return;
        }

        try {
            const raw = window.localStorage.getItem(storageKey);
            if (!raw) {
                return;
            }

            const parsed = JSON.parse(raw) as {
                answers?: Record<number, string | string[]>;
                followups?: Record<number, string>;
            };

            if (parsed.answers && typeof parsed.answers === 'object') {
                setAnswers((prev) => ({ ...prev, ...parsed.answers }));
            }

            if (parsed.followups && typeof parsed.followups === 'object') {
                setFollowups((prev) => ({ ...prev, ...parsed.followups }));
            }
        } catch {
            // ignore invalid local cache
        }
    }, [storageKey, isLocked]);

    useEffect(() => {
        if (!storageKey || isLocked) {
            return;
        }

        const payload = JSON.stringify({ answers, followups, updated_at: Date.now() });
        window.localStorage.setItem(storageKey, payload);
        setDirtySinceLastSync(true);
    }, [answers, followups, storageKey, isLocked]);

    useEffect(() => {
        if (!storageKey || !isLocked) {
            return;
        }

        window.localStorage.removeItem(storageKey);
    }, [storageKey, isLocked]);

    useEffect(() => {
        if (isLocked || !dirtySinceLastSync) {
            return;
        }

        const timer = window.setTimeout(() => {
            void saveDraft(true);
        }, 15000);

        return () => window.clearTimeout(timer);
    }, [dirtySinceLastSync, isLocked, answers, followups]);

    const submitAngket = async (event: FormEvent) => {
        event.preventDefault();

        setProcessingSubmit(true);
        setServerMessage(null);
        setIsSuccess(false);
        setErrors({});

        try {
            const draftSaved = await saveDraft();
            if (!draftSaved) {
                return;
            }
            const csrfToken = getCsrfToken();
            const response = await fetch('/api/v1/ppdb/angket/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    pendaftar_id: pendaftar.id,
                    angket_form_id: form.id,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                const nextErrors: Record<string, string> = {};
                Object.entries((result?.errors ?? {}) as Record<string, string[]>).forEach(([key, value]) => {
                    nextErrors[key] = value[0] ?? 'Data belum lengkap.';
                });
                setErrors(nextErrors);
                setServerMessage(result?.message ?? 'Angket belum lengkap. Mohon periksa kembali jawaban Anda.');
                return;
            }

            setServerMessage('Angket berhasil disubmit.');
            setIsSuccess(true);
            if (storageKey) {
                window.localStorage.removeItem(storageKey);
            }
            window.location.href = '/user/dashboard';
        } catch {
            setServerMessage('Gagal mengirim angket. Silakan coba beberapa saat lagi.');
        } finally {
            setProcessingSubmit(false);
        }
    };

    return (
        <>
            <Head title="Pengisian Angket" />
            <FcmBootstrap />

            <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
                <div className="mx-auto max-w-5xl space-y-6">
                    <Card className="rounded-2xl border-slate-200">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-2xl font-black">
                                <ClipboardPenLine className="h-6 w-6 text-emerald-700" />
                                Pengisian Angket Pendaftar
                            </CardTitle>
                            <CardDescription>
                                {pendaftar.nama_lengkap} - {pendaftar.nomor_pendaftaran} | {form.nama} (v{form.versi})
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-wrap items-center gap-3">
                            <Button asChild variant="outline" className="rounded-xl">
                                <Link href="/user/dashboard">Kembali ke Dashboard</Link>
                            </Button>
                            {isLocked && (
                                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                                    Angket sudah terkunci / tersubmit
                                </span>
                            )}
                        </CardContent>
                    </Card>

                    {serverMessage && (
                        <Alert className={isSuccess ? 'border-emerald-300 bg-emerald-50' : 'border-amber-300 bg-amber-50'}>
                            {isSuccess ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <AlertCircle className="h-4 w-4 text-amber-700" />}
                            <AlertTitle>{isSuccess ? 'Berhasil' : 'Perlu Perhatian'}</AlertTitle>
                            <AlertDescription>{serverMessage}</AlertDescription>
                        </Alert>
                    )}

                    <form onSubmit={submitAngket} className="space-y-5">
                        {form.sections.map((section) => (
                            <Card key={section.id} className="rounded-2xl border-slate-200">
                                <CardHeader>
                                    <CardTitle className="text-xl font-black">{section.urutan}. {section.nama}</CardTitle>
                                    {section.keterangan && <CardDescription>{section.keterangan}</CardDescription>}
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {section.pertanyaans.map((pertanyaan) => {
                                        const fieldError = errors[`pertanyaan_${pertanyaan.id}`];
                                        const followupError = errors[`followup_${pertanyaan.id}`];
                                        const currentValue = answers[pertanyaan.id];
                                        const optionList = pertanyaan.opsi_jawaban ?? [];

                                        return (
                                            <div key={pertanyaan.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                                                <Label className="text-sm leading-relaxed font-semibold">
                                                    {sanitizeBankMarkerText(pertanyaan.label_pertanyaan) || '-'} {pertanyaan.is_required ? '*' : ''}
                                                </Label>

                                                {pertanyaan.tipe_pertanyaan === 'radio' && (
                                                    <div className="grid gap-2 sm:grid-cols-2">
                                                        {optionList.map((option) => (
                                                            <button
                                                                key={option}
                                                                type="button"
                                                                disabled={isLocked}
                                                                onClick={() => setAnswers((prev) => ({ ...prev, [pertanyaan.id]: option }))}
                                                                className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                                                                    currentValue === option
                                                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                                        : 'border-slate-200 hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                {option}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}

                                                {pertanyaan.tipe_pertanyaan === 'checkbox' && (
                                                    <div className="space-y-2">
                                                        {optionList.map((option) => {
                                                            const selected = Array.isArray(currentValue) ? currentValue : [];
                                                            const checked = selected.includes(option);

                                                            return (
                                                                <label key={option} className="flex items-center gap-2 text-sm text-slate-700">
                                                                    <Checkbox
                                                                        checked={checked}
                                                                        disabled={isLocked}
                                                                        onCheckedChange={(nextChecked) => {
                                                                            setAnswers((prev) => {
                                                                                const existing = Array.isArray(prev[pertanyaan.id]) ? [...(prev[pertanyaan.id] as string[])] : [];
                                                                                const next = nextChecked
                                                                                    ? [...existing, option]
                                                                                    : existing.filter((value) => value !== option);
                                                                                return { ...prev, [pertanyaan.id]: next };
                                                                            });
                                                                        }}
                                                                    />
                                                                    <span>{option}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                )}

                                                {pertanyaan.tipe_pertanyaan === 'textarea' && (
                                                    <textarea
                                                        value={Array.isArray(currentValue) ? '' : (currentValue ?? '')}
                                                        onChange={(event) => setAnswers((prev) => ({ ...prev, [pertanyaan.id]: event.target.value }))}
                                                        placeholder={pertanyaan.placeholder ?? 'Tulis jawaban Anda'}
                                                        disabled={isLocked}
                                                        className="min-h-24 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                                    />
                                                )}

                                                {(pertanyaan.tipe_pertanyaan === 'text' || (pertanyaan.tipe_pertanyaan !== 'radio' && pertanyaan.tipe_pertanyaan !== 'checkbox' && pertanyaan.tipe_pertanyaan !== 'textarea')) && (
                                                    <Input
                                                        value={Array.isArray(currentValue) ? '' : (currentValue ?? '')}
                                                        onChange={(event) => setAnswers((prev) => ({ ...prev, [pertanyaan.id]: event.target.value }))}
                                                        placeholder={pertanyaan.placeholder ?? 'Isi jawaban'}
                                                        disabled={isLocked}
                                                    />
                                                )}

                                                {sanitizeBankMarkerText(pertanyaan.help_text) !== '' && (
                                                    <p className="text-xs text-slate-500">{sanitizeBankMarkerText(pertanyaan.help_text)}</p>
                                                )}
                                                <InputError message={fieldError} />

                                                {pertanyaan.has_followup && (
                                                    <div className="space-y-2 pt-2">
                                                        <Label className="text-sm">
                                                            {pertanyaan.followup_label ?? 'Keterangan tambahan'} {pertanyaan.followup_required ? '*' : ''}
                                                        </Label>
                                                        {pertanyaan.followup_input_type === 'textarea' ? (
                                                            <textarea
                                                                value={followups[pertanyaan.id] ?? ''}
                                                                onChange={(event) =>
                                                                    setFollowups((prev) => ({ ...prev, [pertanyaan.id]: event.target.value }))
                                                                }
                                                                disabled={isLocked}
                                                                className="min-h-20 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                                            />
                                                        ) : (
                                                            <Input
                                                                type={pertanyaan.followup_input_type === 'number' ? 'number' : 'text'}
                                                                value={followups[pertanyaan.id] ?? ''}
                                                                onChange={(event) =>
                                                                    setFollowups((prev) => ({ ...prev, [pertanyaan.id]: event.target.value }))
                                                                }
                                                                disabled={isLocked}
                                                            />
                                                        )}
                                                        <InputError message={followupError} />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </CardContent>
                            </Card>
                        ))}

                        {!isLocked && (
                            <div className="sticky bottom-4 z-10 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={saveDraft}
                                    disabled={processingDraft || processingSubmit}
                                >
                                    {(processingDraft || processingSubmit) ? <Spinner className="mr-1" /> : <Save className="mr-1 h-4 w-4" />}
                                    Simpan Draft
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                    disabled={processingSubmit || processingDraft}
                                >
                                    {(processingSubmit || processingDraft) && <Spinner className="mr-1" />}
                                    Submit Angket
                                </Button>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </>
    );
}
