<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveBiayaRequest;
use App\Models\Biaya;
use App\Services\Master\BiayaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BiayaController extends ApiController
{
    public function __construct(private readonly BiayaService $biayaService) {}

    /**
     * Display a listing of biaya.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->biayaService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data biaya berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created biaya.
     */
    public function store(SaveBiayaRequest $request): JsonResponse
    {
        $biaya = $this->biayaService->create($request->validated());

        return $this->successResponse('Biaya berhasil dibuat.', $biaya, [], 201);
    }

    /**
     * Display the specified biaya.
     */
    public function show(Biaya $biaya): JsonResponse
    {
        return $this->successResponse(
            'Detail biaya berhasil diambil.',
            $biaya->load(['tahunAjaran', 'kelas', 'gelombangPpdb', 'jenisPembayaran']),
        );
    }

    /**
     * Update the specified biaya.
     */
    public function update(SaveBiayaRequest $request, Biaya $biaya): JsonResponse
    {
        $biaya = $this->biayaService->update($biaya, $request->validated());

        return $this->successResponse('Biaya berhasil diperbarui.', $biaya);
    }

    /**
     * Remove the specified biaya.
     */
    public function destroy(Biaya $biaya): JsonResponse
    {
        $this->biayaService->delete($biaya);

        return $this->successResponse('Biaya berhasil dihapus.');
    }
}
