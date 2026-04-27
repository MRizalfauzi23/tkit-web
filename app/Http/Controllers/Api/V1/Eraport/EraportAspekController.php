<?php

namespace App\Http\Controllers\Api\V1\Eraport;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Eraport\SaveEraportAspekRequest;
use App\Models\EraportAspek;
use App\Services\Eraport\EraportAspekService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EraportAspekController extends ApiController
{
    public function __construct(private readonly EraportAspekService $aspekService) {}

    /**
     * Display a listing of aspek.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->aspekService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data aspek e-raport berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created aspek.
     */
    public function store(SaveEraportAspekRequest $request): JsonResponse
    {
        $aspek = $this->aspekService->create($request->validated());

        return $this->successResponse('Aspek e-raport berhasil dibuat.', $aspek, [], 201);
    }

    /**
     * Display the specified aspek.
     */
    public function show(EraportAspek $eraportAspek): JsonResponse
    {
        return $this->successResponse('Detail aspek e-raport berhasil diambil.', $eraportAspek);
    }

    /**
     * Update the specified aspek.
     */
    public function update(SaveEraportAspekRequest $request, EraportAspek $eraportAspek): JsonResponse
    {
        $aspek = $this->aspekService->update($eraportAspek, $request->validated());

        return $this->successResponse('Aspek e-raport berhasil diperbarui.', $aspek);
    }

    /**
     * Remove the specified aspek.
     */
    public function destroy(EraportAspek $eraportAspek): JsonResponse
    {
        $this->aspekService->delete($eraportAspek);

        return $this->successResponse('Aspek e-raport berhasil dihapus.');
    }
}

