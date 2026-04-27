<?php

namespace App\Http\Controllers\Api\V1\Eraport;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Eraport\SaveEraportIndikatorRequest;
use App\Http\Requests\Api\V1\Eraport\SyncDefaultEraportIndikatorRequest;
use App\Models\EraportIndikator;
use App\Services\Eraport\EraportIndikatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EraportIndikatorController extends ApiController
{
    public function __construct(private readonly EraportIndikatorService $indikatorService) {}

    /**
     * Display a listing of indikator.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->indikatorService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data indikator e-raport berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created indikator.
     */
    public function store(SaveEraportIndikatorRequest $request): JsonResponse
    {
        $indikator = $this->indikatorService->create($request->validated());

        return $this->successResponse('Indikator e-raport berhasil dibuat.', $indikator, [], 201);
    }

    /**
     * Display the specified indikator.
     */
    public function show(EraportIndikator $eraportIndikator): JsonResponse
    {
        return $this->successResponse(
            'Detail indikator e-raport berhasil diambil.',
            $eraportIndikator->load('aspek'),
        );
    }

    /**
     * Update the specified indikator.
     */
    public function update(SaveEraportIndikatorRequest $request, EraportIndikator $eraportIndikator): JsonResponse
    {
        $indikator = $this->indikatorService->update($eraportIndikator, $request->validated());

        return $this->successResponse('Indikator e-raport berhasil diperbarui.', $indikator);
    }

    /**
     * Remove the specified indikator.
     */
    public function destroy(EraportIndikator $eraportIndikator): JsonResponse
    {
        $this->indikatorService->delete($eraportIndikator);

        return $this->successResponse('Indikator e-raport berhasil dihapus.');
    }

    /**
     * Sync default indikator for selected kelompok.
     */
    public function syncDefault(SyncDefaultEraportIndikatorRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $summary = $this->indikatorService->syncDefault(
            (string) ($payload['kelompok'] ?? 'all'),
            (string) ($payload['mode'] ?? 'upsert'),
        );

        return $this->successResponse('Sinkronisasi indikator default e-raport berhasil.', $summary);
    }
}
