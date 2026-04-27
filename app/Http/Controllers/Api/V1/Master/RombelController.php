<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveRombelRequest;
use App\Models\Rombel;
use App\Services\Master\RombelService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RombelController extends ApiController
{
    public function __construct(private readonly RombelService $rombelService) {}

    /**
     * Display a listing of rombel.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->rombelService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data rombel berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created rombel.
     */
    public function store(SaveRombelRequest $request): JsonResponse
    {
        $rombel = $this->rombelService->create($request->validated());

        return $this->successResponse('Rombel berhasil dibuat.', $rombel, [], 201);
    }

    /**
     * Display the specified rombel.
     */
    public function show(Rombel $rombel): JsonResponse
    {
        return $this->successResponse(
            'Detail rombel berhasil diambil.',
            $rombel->load('kelas:id,kode,nama'),
        );
    }

    /**
     * Update the specified rombel.
     */
    public function update(SaveRombelRequest $request, Rombel $rombel): JsonResponse
    {
        $rombel = $this->rombelService->update($rombel, $request->validated());

        return $this->successResponse('Rombel berhasil diperbarui.', $rombel);
    }

    /**
     * Remove the specified rombel.
     */
    public function destroy(Rombel $rombel): JsonResponse
    {
        $this->rombelService->delete($rombel);

        return $this->successResponse('Rombel berhasil dihapus.');
    }
}

