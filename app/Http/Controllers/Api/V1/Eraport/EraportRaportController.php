<?php

namespace App\Http\Controllers\Api\V1\Eraport;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Eraport\PullClassroomRaportsRequest;
use App\Http\Requests\Api\V1\Eraport\SaveEraportRaportRequest;
use App\Http\Requests\Api\V1\Eraport\SubmitClassroomRaportsRequest;
use App\Http\Requests\Api\V1\Eraport\SyncEraportRaportFromDailyAssessmentsRequest;
use App\Http\Requests\Api\V1\Eraport\SyncEraportRaportDetailRequest;
use App\Http\Requests\Api\V1\Eraport\UpdateEraportRaportStatusRequest;
use App\Models\EraportRaport;
use App\Services\Eraport\EraportRaportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EraportRaportController extends ApiController
{
    public function __construct(private readonly EraportRaportService $raportService) {}

    /**
     * Display a listing of raport.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['tahun_ajaran_id', 'kelas_id', 'semester', 'status', 'search']);
        $paginator = $this->raportService->paginate(
            $request->integer('per_page', 10),
            $filters,
        );

        return $this->successResponse(
            'Data e-raport berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created raport.
     */
    public function store(SaveEraportRaportRequest $request): JsonResponse
    {
        $raport = $this->raportService->create($request->validated());

        return $this->successResponse('E-raport berhasil dibuat.', $raport, [], 201);
    }

    /**
     * Display the specified raport.
     */
    public function show(EraportRaport $eraportRaport): JsonResponse
    {
        return $this->successResponse(
            'Detail e-raport berhasil diambil.',
            $this->raportService->loadDetail($eraportRaport),
        );
    }

    /**
     * Update the specified raport.
     */
    public function update(SaveEraportRaportRequest $request, EraportRaport $eraportRaport): JsonResponse
    {
        $raport = $this->raportService->update($eraportRaport, $request->validated());

        return $this->successResponse('E-raport berhasil diperbarui.', $raport);
    }

    /**
     * Remove the specified raport.
     */
    public function destroy(EraportRaport $eraportRaport): JsonResponse
    {
        $this->raportService->delete($eraportRaport);

        return $this->successResponse('E-raport berhasil dihapus.');
    }

    /**
     * Sync detail indikator raport.
     */
    public function syncDetails(
        SyncEraportRaportDetailRequest $request,
        EraportRaport $eraportRaport
    ): JsonResponse {
        $raport = $this->raportService->syncDetails($eraportRaport, $request->validated('details'));

        return $this->successResponse('Detail e-raport berhasil disinkronkan.', $raport);
    }

    /**
     * Sync raport details from daily assessments with month-period aggregation.
     */
    public function syncFromDailyAssessments(
        SyncEraportRaportFromDailyAssessmentsRequest $request,
        EraportRaport $eraportRaport
    ): JsonResponse {
        $payload = $request->validated();
        $result = $this->raportService->syncFromDailyAssessments(
            $eraportRaport,
            (string) $payload['start_month'],
            (int) ($payload['months_count'] ?? 3),
            (bool) ($payload['overwrite_narasi'] ?? false),
        );

        return $this->successResponse(
            'Detail e-raport berhasil ditarik dari penilaian harian.',
            $result['raport'],
            $result['meta'],
        );
    }

    /**
     * Pull raport draft by classroom from daily assessments.
     */
    public function pullClassroom(PullClassroomRaportsRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $summary = $this->raportService->pullByClassroom(
            (int) $payload['kelas_id'],
            (int) $payload['tahun_ajaran_id'],
            (string) $payload['start_month'],
            (int) ($payload['months_count'] ?? 3),
            (bool) ($payload['overwrite_narasi'] ?? false),
        );

        return $this->successResponse('Draft raport per kelas berhasil ditarik dari penilaian harian.', $summary);
    }

    /**
     * Submit classroom raports as final from wali kelas.
     */
    public function submitClassroom(SubmitClassroomRaportsRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $summary = $this->raportService->submitClassroom(
            (int) $payload['kelas_id'],
            (int) $payload['tahun_ajaran_id'],
            (string) $payload['start_month'],
            (int) ($payload['months_count'] ?? 3),
        );

        return $this->successResponse('Raport per kelas berhasil disubmit final oleh wali kelas.', $summary);
    }

    /**
     * Update status raport (draft/validated/published).
     */
    public function updateStatus(
        UpdateEraportRaportStatusRequest $request,
        EraportRaport $eraportRaport
    ): JsonResponse {
        $user = $request->user();
        $status = $request->validated('status');
        $isAdmin = $user !== null
            && (((string) ($user->role ?? '')) === 'admin' || $user->hasRole('admin'));

        if ($status === 'validated' && ! $isAdmin && ! $user?->hasPermission('eraport.raport.validate')) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki permission validasi e-raport.',
                'data' => null,
                'meta' => [],
            ], 403);
        }

        if ($status === 'published' && ! $isAdmin && ! $user?->hasPermission('eraport.raport.publish')) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki permission publish e-raport.',
                'data' => null,
                'meta' => [],
            ], 403);
        }

        $catatan = $request->validated('catatan_kepala_sekolah');
        $raport = $this->raportService->updateStatus(
            $eraportRaport,
            $status,
            $user?->id,
            $catatan,
        );

        return $this->successResponse('Status e-raport berhasil diperbarui.', $raport);
    }
}
