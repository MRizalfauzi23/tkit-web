<?php

namespace App\Http\Controllers\Api\V1\Eraport;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Eraport\SaveEraportDailyAssessmentRequest;
use App\Http\Requests\Api\V1\Eraport\SyncEraportDailyAssessmentMatrixRequest;
use App\Models\EraportDailyAssessment;
use App\Services\Eraport\EraportDailyAssessmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EraportDailyAssessmentController extends ApiController
{
    public function __construct(private readonly EraportDailyAssessmentService $dailyAssessmentService) {}

    /**
     * Display a listing of daily assessments.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only([
            'pendaftar_id',
            'eraport_indikator_id',
        ]);

        $paginator = $this->dailyAssessmentService->paginate(
            $request->integer('per_page', 10),
            $filters,
        );

        return $this->successResponse(
            'Data penilaian harian e-raport berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Display paginated summaries grouped by date for clean list view.
     */
    public function summaries(Request $request): JsonResponse
    {
        $perPage = $request->integer('per_page', 15);

        $paginator = $this->dailyAssessmentService->summaries($perPage);

        return $this->successResponse(
            'Ringkasan penilaian harian berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }


    /**
     * Return matrix data for table-based input.
     */
    public function matrix(Request $request): JsonResponse
    {
        $payload = $this->dailyAssessmentService->matrix($request->only([
            'tanggal_penilaian',
            'kelas_id',
            'search',
            'student_page',
            'student_per_page',
        ]));

        return $this->successResponse(
            'Data matrix penilaian harian berhasil diambil.',
            [
                'tanggal_penilaian' => $payload['tanggal_penilaian'],
                'students' => $payload['students'],
                'indikators' => $payload['indikators'],
                'values' => $payload['values'],
            ],
            $payload['meta'],
        );
    }

    /**
     * Store a newly created daily assessment.
     */
    public function store(SaveEraportDailyAssessmentRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $payload['guru_id'] = $request->user()?->id;

        $dailyAssessment = $this->dailyAssessmentService->create($payload);

        return $this->successResponse('Penilaian harian e-raport berhasil dibuat.', $dailyAssessment, [], 201);
    }

    /**
     * Display the specified daily assessment.
     */
    public function show(EraportDailyAssessment $dailyAssessment): JsonResponse
    {
        return $this->successResponse(
            'Detail penilaian harian e-raport berhasil diambil.',
            $dailyAssessment->load([
                'pendaftar:id,nama_lengkap,nomor_pendaftaran',
                'indikator:id,eraport_aspek_id,kode,indikator',
                'indikator.aspek:id,kode,nama',
                'guru:id,name,email',
            ]),
        );
    }

    /**
     * Update the specified daily assessment.
     */
    public function update(
        SaveEraportDailyAssessmentRequest $request,
        EraportDailyAssessment $dailyAssessment
    ): JsonResponse {
        $updatedDailyAssessment = $this->dailyAssessmentService->update($dailyAssessment, $request->validated());

        return $this->successResponse('Penilaian harian e-raport berhasil diperbarui.', $updatedDailyAssessment);
    }

    /**
     * Remove the specified daily assessment.
     */
    public function destroy(EraportDailyAssessment $dailyAssessment): JsonResponse
    {
        $this->dailyAssessmentService->delete($dailyAssessment);

        return $this->successResponse('Penilaian harian e-raport berhasil dihapus.');
    }

    /**
     * Sync matrix values with batch upsert.
     */
    public function syncMatrix(SyncEraportDailyAssessmentMatrixRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $summary = $this->dailyAssessmentService->syncMatrix(
            (string) $payload['tanggal_penilaian'],
            $payload['rows'],
            $request->user()?->id,
        );

        return $this->successResponse('Matrix penilaian harian berhasil disinkronkan.', $summary);
    }
}
