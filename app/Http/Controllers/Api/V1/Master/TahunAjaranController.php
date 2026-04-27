<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\ImportTahunAjaranRequest;
use App\Http\Requests\Api\V1\Master\SaveTahunAjaranRequest;
use App\Models\TahunAjaran;
use App\Services\Master\TahunAjaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TahunAjaranController extends ApiController
{
    public function __construct(private readonly TahunAjaranService $tahunAjaranService) {}

    /**
     * Display a listing of tahun ajaran.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->tahunAjaranService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data tahun ajaran berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created tahun ajaran.
     */
    public function store(SaveTahunAjaranRequest $request): JsonResponse
    {
        $tahunAjaran = $this->tahunAjaranService->create($request->validated());

        return $this->successResponse('Tahun ajaran berhasil dibuat.', $tahunAjaran, [], 201);
    }

    /**
     * Display the specified tahun ajaran.
     */
    public function show(TahunAjaran $tahunAjaran): JsonResponse
    {
        return $this->successResponse('Detail tahun ajaran berhasil diambil.', $tahunAjaran);
    }

    /**
     * Update the specified tahun ajaran.
     */
    public function update(SaveTahunAjaranRequest $request, TahunAjaran $tahunAjaran): JsonResponse
    {
        $tahunAjaran = $this->tahunAjaranService->update($tahunAjaran, $request->validated());

        return $this->successResponse('Tahun ajaran berhasil diperbarui.', $tahunAjaran);
    }

    /**
     * Remove the specified tahun ajaran.
     */
    public function destroy(TahunAjaran $tahunAjaran): JsonResponse
    {
        $this->tahunAjaranService->delete($tahunAjaran);

        return $this->successResponse('Tahun ajaran berhasil dihapus.');
    }

    /**
     * Import batch tahun ajaran dari template.
     */
    public function import(ImportTahunAjaranRequest $request): JsonResponse
    {
        $summary = $this->tahunAjaranService->import($request->validated('rows'));

        return $this->successResponse('Import tahun ajaran berhasil diproses.', $summary);
    }
}
