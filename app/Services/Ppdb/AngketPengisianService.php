<?php

namespace App\Services\Ppdb;

use App\Models\AngketJawaban;
use App\Models\AngketJawabanDraft;
use App\Models\AngketPendaftarSession;
use App\Models\AngketPertanyaan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AngketPengisianService
{
    /**
     * Save or update draft jawaban angket ke database.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function saveDraft(array $payload): array
    {
        return DB::transaction(function () use ($payload): array {
            $session = AngketPendaftarSession::query()->firstOrCreate(
                [
                    'pendaftar_id' => $payload['pendaftar_id'],
                    'angket_form_id' => $payload['angket_form_id'],
                ],
                [
                    'status_angket' => 'sedang_diisi',
                    'started_at' => now(),
                    'last_activity_at' => now(),
                ],
            );

            if ($session->is_locked) {
                throw ValidationException::withMessages([
                    'session' => ['Sesi angket sudah dikunci dan tidak bisa diubah.'],
                ]);
            }

            $pertanyaan = AngketPertanyaan::query()
                ->whereKey($payload['angket_pertanyaan_id'])
                ->whereHas('section', fn ($query) => $query->where('angket_form_id', $payload['angket_form_id']))
                ->first();

            if ($pertanyaan === null) {
                throw ValidationException::withMessages([
                    'angket_pertanyaan_id' => ['Pertanyaan tidak ditemukan pada form angket yang dipilih.'],
                ]);
            }

            $draft = AngketJawabanDraft::query()->updateOrCreate(
                [
                    'angket_pendaftar_session_id' => $session->id,
                    'angket_pertanyaan_id' => $pertanyaan->id,
                ],
                [
                    'jawaban_value' => $payload['jawaban_value'] ?? null,
                    'jawaban_json' => $payload['jawaban_json'] ?? null,
                    'followup_value' => $payload['followup_value'] ?? null,
                    'answered_at' => now(),
                ],
            );

            $session->update([
                'status_angket' => 'sedang_diisi',
                'started_at' => $session->started_at ?? now(),
                'last_activity_at' => now(),
            ]);

            return [
                'session' => $session->fresh(),
                'draft' => $draft->fresh()->load('pertanyaan'),
            ];
        });
    }

    /**
     * Submit final jawaban dari draft ke tabel utama angket_jawabans.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function submit(array $payload): array
    {
        return DB::transaction(function () use ($payload): array {
            $session = AngketPendaftarSession::query()
                ->with([
                    'drafts.pertanyaan.section',
                    'form.sections' => fn ($query) => $query->where('is_active', true)->orderBy('urutan'),
                    'form.sections.pertanyaans' => fn ($query) => $query->where('is_active', true)->orderBy('urutan'),
                ])
                ->where('pendaftar_id', $payload['pendaftar_id'])
                ->where('angket_form_id', $payload['angket_form_id'])
                ->first();

            if ($session === null) {
                throw ValidationException::withMessages([
                    'session' => ['Sesi angket belum ditemukan. Mulai isi angket terlebih dahulu.'],
                ]);
            }

            if ($session->is_locked) {
                throw ValidationException::withMessages([
                    'session' => ['Angket sudah pernah disubmit dan tidak dapat diubah kembali.'],
                ]);
            }

            $draftByPertanyaan = $session->drafts->keyBy('angket_pertanyaan_id');
            $requiredErrors = [];

            foreach ($session->form->sections as $section) {
                foreach ($section->pertanyaans as $pertanyaan) {
                    if (! $pertanyaan->is_required) {
                        continue;
                    }

                    $draft = $draftByPertanyaan->get($pertanyaan->id);
                    $hasMainAnswer = $this->hasMainAnswer($draft?->jawaban_value, $draft?->jawaban_json);

                    if (! $hasMainAnswer) {
                        $requiredErrors["pertanyaan_{$pertanyaan->id}"] = "Pertanyaan wajib belum diisi: {$pertanyaan->label_pertanyaan}";
                        continue;
                    }

                    if ($pertanyaan->has_followup && $pertanyaan->followup_required) {
                        $needsFollowup = $this->needsFollowup($draft?->jawaban_value, $draft?->jawaban_json);
                        if ($needsFollowup && blank($draft?->followup_value)) {
                            $requiredErrors["followup_{$pertanyaan->id}"] = "Follow-up wajib belum diisi: {$pertanyaan->followup_label}";
                        }
                    }
                }
            }

            if ($requiredErrors !== []) {
                $session->update([
                    'status_angket' => 'belum_lengkap',
                    'last_activity_at' => now(),
                ]);

                throw ValidationException::withMessages($requiredErrors);
            }

            $submittedAt = now();

            foreach ($session->drafts as $draft) {
                $pertanyaan = $draft->pertanyaan;

                AngketJawaban::query()->updateOrCreate(
                    [
                        'angket_pendaftar_session_id' => $session->id,
                        'angket_pertanyaan_id' => $pertanyaan->id,
                    ],
                    [
                        'pendaftar_id' => $session->pendaftar_id,
                        'angket_form_id' => $session->angket_form_id,
                        'pertanyaan_kode' => $pertanyaan->kode,
                        'pertanyaan_label' => $pertanyaan->label_pertanyaan,
                        'tipe_pertanyaan' => $pertanyaan->tipe_pertanyaan,
                        'is_required' => $pertanyaan->is_required,
                        'jawaban_value' => $draft->jawaban_value,
                        'jawaban_json' => $draft->jawaban_json,
                        'followup_value' => $draft->followup_value,
                        'submitted_at' => $submittedAt,
                    ],
                );
            }

            $session->update([
                'status_angket' => 'sudah_isi',
                'submitted_at' => $submittedAt,
                'last_activity_at' => $submittedAt,
                'is_locked' => true,
            ]);

            return [
                'session' => $session->fresh(),
                'total_jawaban' => AngketJawaban::query()
                    ->where('angket_pendaftar_session_id', $session->id)
                    ->count(),
            ];
        });
    }

    private function hasMainAnswer(?string $jawabanValue, mixed $jawabanJson): bool
    {
        if (filled($jawabanValue)) {
            return true;
        }

        if (is_array($jawabanJson) && count($jawabanJson) > 0) {
            return true;
        }

        return false;
    }

    private function needsFollowup(?string $jawabanValue, mixed $jawabanJson): bool
    {
        if (is_array($jawabanJson)) {
            $joined = Str::lower(implode(' ', array_map(fn ($v) => (string) $v, $jawabanJson)));

            return str_contains($joined, 'ya') || in_array('1', $jawabanJson, true) || in_array(true, $jawabanJson, true);
        }

        $value = Str::lower(trim((string) $jawabanValue));

        return in_array($value, ['ya', 'yes', 'true', '1'], true);
    }
}
