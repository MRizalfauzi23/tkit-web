<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveKelasRequest;
use App\Models\Kelas;
use App\Services\Master\KelasService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KelasController extends ApiController
{
    public function __construct(private readonly KelasService $kelasService) {}

    /**
     * Display a listing of kelas.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->kelasService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data kelas berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created kelas.
     */
    public function store(SaveKelasRequest $request): JsonResponse
    {
        $kelas = $this->kelasService->create($request->validated());

        return $this->successResponse('Kelas berhasil dibuat.', $kelas, [], 201);
    }

    /**
     * Display the specified kelas.
     */
    public function show(Kelas $kelas): JsonResponse
    {
        return $this->successResponse('Detail kelas berhasil diambil.', $kelas);
    }

    /**
     * Update the specified kelas.
     */
    public function update(SaveKelasRequest $request, Kelas $kelas): JsonResponse
    {
        $kelas = $this->kelasService->update($kelas, $request->validated());

        return $this->successResponse('Kelas berhasil diperbarui.', $kelas);
    }

    /**
     * Remove the specified kelas.
     */
    public function destroy(Kelas $kelas): JsonResponse
    {
        $this->kelasService->delete($kelas);

        return $this->successResponse('Kelas berhasil dihapus.');
    }
}
