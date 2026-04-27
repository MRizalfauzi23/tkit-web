<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveSuratRequest;
use App\Models\Surat;
use App\Services\Master\SuratService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SuratController extends ApiController
{
    public function __construct(private readonly SuratService $suratService) {}

    /**
     * Display a listing of surat.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->suratService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data surat berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created surat.
     */
    public function store(SaveSuratRequest $request): JsonResponse
    {
        $surat = $this->suratService->create($request->validated());

        return $this->successResponse('Surat berhasil dibuat.', $surat, [], 201);
    }

    /**
     * Display the specified surat.
     */
    public function show(Surat $surat): JsonResponse
    {
        return $this->successResponse('Detail surat berhasil diambil.', $surat);
    }

    /**
     * Update the specified surat.
     */
    public function update(SaveSuratRequest $request, Surat $surat): JsonResponse
    {
        $surat = $this->suratService->update($surat, $request->validated());

        return $this->successResponse('Surat berhasil diperbarui.', $surat);
    }

    /**
     * Remove the specified surat.
     */
    public function destroy(Surat $surat): JsonResponse
    {
        $this->suratService->delete($surat);

        return $this->successResponse('Surat berhasil dihapus.');
    }
}
