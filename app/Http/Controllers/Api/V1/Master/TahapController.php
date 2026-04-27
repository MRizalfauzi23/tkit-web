<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveTahapRequest;
use App\Models\Tahap;
use App\Services\Master\TahapService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TahapController extends ApiController
{
    public function __construct(private readonly TahapService $tahapService) {}

    /**
     * Display a listing of tahap.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->tahapService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data tahap berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created tahap.
     */
    public function store(SaveTahapRequest $request): JsonResponse
    {
        $tahap = $this->tahapService->create($request->validated());

        return $this->successResponse('Tahap berhasil dibuat.', $tahap, [], 201);
    }

    /**
     * Display the specified tahap.
     */
    public function show(Tahap $tahap): JsonResponse
    {
        return $this->successResponse('Detail tahap berhasil diambil.', $tahap->load('gelombangPpdb'));
    }

    /**
     * Update the specified tahap.
     */
    public function update(SaveTahapRequest $request, Tahap $tahap): JsonResponse
    {
        $tahap = $this->tahapService->update($tahap, $request->validated());

        return $this->successResponse('Tahap berhasil diperbarui.', $tahap);
    }

    /**
     * Remove the specified tahap.
     */
    public function destroy(Tahap $tahap): JsonResponse
    {
        $this->tahapService->delete($tahap);

        return $this->successResponse('Tahap berhasil dihapus.');
    }
}
