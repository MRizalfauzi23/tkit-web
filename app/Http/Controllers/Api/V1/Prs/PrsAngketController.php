<?php

namespace App\Http\Controllers\Api\V1\Prs;

use App\Http\Controllers\Api\V1\ApiController;
use App\Models\AngketForm;
use App\Models\AngketJawaban;
use App\Models\AngketPendaftarSession;
use App\Models\Pendaftar;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrsAngketController extends ApiController
{
    /**
     * Display PRS angket data with status filter.
     */
    public function index(Request $request): JsonResponse
    {
        $status = strtolower(trim((string) $request->query('status', '')));
        $search = trim((string) $request->query('search', ''));
        $perPage = max(1, min(100, $request->integer('per_page', 20)));

        $mappedStatus = match ($status) {
            'sudah_lengkap', 'sudah_isi' => 'sudah_isi',
            'belum_lengkap' => 'belum_lengkap',
            'sedang_diisi' => 'sedang_diisi',
            default => null,
        };

        if ($mappedStatus === 'belum_lengkap') {
            $activeForm = AngketForm::query()
                ->where('is_active', true)
                ->orderByDesc('versi')
                ->orderByDesc('id')
                ->first(['id', 'nama']);

            $paginator = Pendaftar::query()
                ->where('status_pembayaran', 'sudah_bayar')
                ->whereDoesntHave('angketSessions', fn (Builder $query) => $query->withoutGlobalScope('current_team'))
                ->when($search !== '', function (Builder $query) use ($search): void {
                    $query->where(function (Builder $searchQuery) use ($search): void {
                        $searchQuery
                            ->where('nomor_pendaftaran', 'like', "%{$search}%")
                            ->orWhere('nama_lengkap', 'like', "%{$search}%")
                            ->orWhere('no_hp_ayah', 'like', "%{$search}%")
                            ->orWhere('no_hp_ibu', 'like', "%{$search}%");
                    });
                })
                ->orderByDesc('updated_at')
                ->paginate($perPage);

            $rows = collect($paginator->items())->map(function (Pendaftar $pendaftar) use ($activeForm): array {
                return [
                    'id' => $pendaftar->id,
                    'session_id' => null,
                    'status_angket' => 'belum_lengkap',
                    'is_locked' => false,
                    'started_at' => null,
                    'last_activity_at' => null,
                    'submitted_at' => null,
                    'updated_at' => optional($pendaftar->updated_at)?->toIso8601String(),
                    'pendaftar' => [
                        'id' => $pendaftar->id,
                        'nomor_pendaftaran' => $pendaftar->nomor_pendaftaran,
                        'nama_lengkap' => $pendaftar->nama_lengkap,
                        'no_hp_ayah' => $pendaftar->no_hp_ayah,
                        'no_hp_ibu' => $pendaftar->no_hp_ibu,
                        'prs_follow_up_note' => $pendaftar->prs_follow_up_note,
                        'prs_follow_up_updated_at' => optional($pendaftar->prs_follow_up_updated_at)?->toIso8601String(),
                    ],
                    'form' => [
                        'id' => $activeForm?->id,
                        'nama_form' => $activeForm?->nama,
                    ],
                ];
            })->values()->all();

            return $this->successResponse(
                'Data angket PRS berhasil diambil.',
                $rows,
                $this->paginationMeta($paginator),
            );
        }

        $paginator = AngketPendaftarSession::query()
            ->withoutGlobalScope('current_team')
            ->with([
                'pendaftar:id,nomor_pendaftaran,nama_lengkap,no_hp_ayah,no_hp_ibu,prs_follow_up_note,prs_follow_up_updated_at',
                'form:id,nama',
            ])
            ->when($mappedStatus !== null, fn (Builder $query) => $query->where('status_angket', $mappedStatus))
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $searchQuery) use ($search): void {
                    $searchQuery
                        ->where('status_angket', 'like', "%{$search}%")
                        ->orWhereHas('pendaftar', function (Builder $pendaftarQuery) use ($search): void {
                            $pendaftarQuery
                                ->where('nomor_pendaftaran', 'like', "%{$search}%")
                                ->orWhere('nama_lengkap', 'like', "%{$search}%");
                        })
                        ->orWhereHas('form', function (Builder $formQuery) use ($search): void {
                            $formQuery->where('nama', 'like', "%{$search}%");
                        });
                });
            })
            ->orderByDesc('updated_at')
            ->paginate($perPage);

        $rows = collect($paginator->items())->map(function (AngketPendaftarSession $session): array {
            return [
                'id' => $session->id,
                'session_id' => $session->id,
                'status_angket' => $session->status_angket,
                'is_locked' => (bool) $session->is_locked,
                'started_at' => optional($session->started_at)?->toIso8601String(),
                'last_activity_at' => optional($session->last_activity_at)?->toIso8601String(),
                'submitted_at' => optional($session->submitted_at)?->toIso8601String(),
                'updated_at' => optional($session->updated_at)?->toIso8601String(),
                'pendaftar' => [
                    'id' => $session->pendaftar?->id,
                    'nomor_pendaftaran' => $session->pendaftar?->nomor_pendaftaran,
                    'nama_lengkap' => $session->pendaftar?->nama_lengkap,
                    'no_hp_ayah' => $session->pendaftar?->no_hp_ayah,
                    'no_hp_ibu' => $session->pendaftar?->no_hp_ibu,
                    'prs_follow_up_note' => $session->pendaftar?->prs_follow_up_note,
                    'prs_follow_up_updated_at' => optional($session->pendaftar?->prs_follow_up_updated_at)?->toIso8601String(),
                ],
                'form' => [
                    'id' => $session->form?->id,
                    'nama_form' => $session->form?->nama,
                ],
            ];
        })->values()->all();

        return $this->successResponse(
            'Data angket PRS berhasil diambil.',
            $rows,
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Display detail jawaban for a PRS angket session.
     */
    public function show(int $session): JsonResponse
    {
        $session = AngketPendaftarSession::query()
            ->withoutGlobalScope('current_team')
            ->with([
                'pendaftar:id,nomor_pendaftaran,nama_lengkap',
                'form:id,nama',
            ])
            ->findOrFail($session);

        $session->loadMissing([
            'pendaftar:id,nomor_pendaftaran,nama_lengkap',
            'form:id,nama',
        ]);

        $jawabans = AngketJawaban::query()
            ->withoutGlobalScope('current_team')
            ->where('angket_pendaftar_session_id', $session->id)
            ->orderBy('id')
            ->get([
                'id',
                'pertanyaan_kode',
                'pertanyaan_label',
                'tipe_pertanyaan',
                'jawaban_value',
                'jawaban_json',
                'followup_value',
                'submitted_at',
            ])
            ->map(fn (AngketJawaban $jawaban): array => [
                'id' => $jawaban->id,
                'pertanyaan_kode' => $jawaban->pertanyaan_kode,
                'pertanyaan_label' => $jawaban->pertanyaan_label,
                'tipe_pertanyaan' => $jawaban->tipe_pertanyaan,
                'jawaban_value' => $jawaban->jawaban_value,
                'jawaban_json' => $jawaban->jawaban_json,
                'followup_value' => $jawaban->followup_value,
                'submitted_at' => optional($jawaban->submitted_at)?->toIso8601String(),
            ])
            ->values()
            ->all();

        return $this->successResponse('Detail jawaban angket berhasil diambil.', [
            'session' => [
                'id' => $session->id,
                'status_angket' => $session->status_angket,
                'submitted_at' => optional($session->submitted_at)?->toIso8601String(),
                'pendaftar' => [
                    'nomor_pendaftaran' => $session->pendaftar?->nomor_pendaftaran,
                    'nama_lengkap' => $session->pendaftar?->nama_lengkap,
                ],
                'form' => [
                    'nama_form' => $session->form?->nama,
                ],
            ],
            'jawabans' => $jawabans,
        ]);
    }

    /**
     * Store/update follow up note for PRS communication.
     */
    public function updateFollowUp(Request $request, Pendaftar $pendaftar): JsonResponse
    {
        $payload = $request->validate([
            'prs_follow_up_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $pendaftar->update([
            'prs_follow_up_note' => isset($payload['prs_follow_up_note'])
                ? trim((string) $payload['prs_follow_up_note'])
                : null,
            'prs_follow_up_updated_at' => now(),
        ]);

        return $this->successResponse('Catatan follow up berhasil disimpan.', [
            'pendaftar_id' => $pendaftar->id,
            'prs_follow_up_note' => $pendaftar->prs_follow_up_note,
            'prs_follow_up_updated_at' => optional($pendaftar->prs_follow_up_updated_at)?->toIso8601String(),
        ]);
    }
}
