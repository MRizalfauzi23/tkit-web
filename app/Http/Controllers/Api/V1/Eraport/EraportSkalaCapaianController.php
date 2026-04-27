<?php

namespace App\Http\Controllers\Api\V1\Eraport;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Eraport\SaveEraportSkalaCapaianRequest;
use App\Models\EraportSkalaCapaian;
use App\Services\Eraport\EraportSkalaCapaianService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EraportSkalaCapaianController extends ApiController
{
    public function __construct(private readonly EraportSkalaCapaianService $skalaCapaianService) {}

    /**
     * Display a listing of skala capaian.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->skalaCapaianService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data skala capaian e-raport berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created skala capaian.
     */
    public function store(SaveEraportSkalaCapaianRequest $request): JsonResponse
    {
        $skala = $this->skalaCapaianService->create($request->validated());

        return $this->successResponse('Skala capaian e-raport berhasil dibuat.', $skala, [], 201);
    }

    /**
     * Display the specified skala capaian.
     */
    public function show(EraportSkalaCapaian $eraportSkalaCapaian): JsonResponse
    {
        return $this->successResponse('Detail skala capaian e-raport berhasil diambil.', $eraportSkalaCapaian);
    }

    /**
     * Update the specified skala capaian.
     */
    public function update(
        SaveEraportSkalaCapaianRequest $request,
        EraportSkalaCapaian $eraportSkalaCapaian
    ): JsonResponse {
        $skala = $this->skalaCapaianService->update($eraportSkalaCapaian, $request->validated());

        return $this->successResponse('Skala capaian e-raport berhasil diperbarui.', $skala);
    }

    /**
     * Remove the specified skala capaian.
     */
    public function destroy(EraportSkalaCapaian $eraportSkalaCapaian): JsonResponse
    {
        $this->skalaCapaianService->delete($eraportSkalaCapaian);

        return $this->successResponse('Skala capaian e-raport berhasil dihapus.');
    }
}

