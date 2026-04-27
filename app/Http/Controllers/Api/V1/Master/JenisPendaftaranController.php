<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveJenisPendaftaranRequest;
use App\Models\JenisPendaftaran;
use App\Services\Master\JenisPendaftaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JenisPendaftaranController extends ApiController
{
    public function __construct(private readonly JenisPendaftaranService $jenisPendaftaranService) {}

    /**
     * Display a listing of jenis pendaftaran.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->jenisPendaftaranService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data jenis pendaftaran berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created jenis pendaftaran.
     */
    public function store(SaveJenisPendaftaranRequest $request): JsonResponse
    {
        $jenisPendaftaran = $this->jenisPendaftaranService->create($request->validated());

        return $this->successResponse('Jenis pendaftaran berhasil dibuat.', $jenisPendaftaran, [], 201);
    }

    /**
     * Display the specified jenis pendaftaran.
     */
    public function show(JenisPendaftaran $jenisPendaftaran): JsonResponse
    {
        return $this->successResponse('Detail jenis pendaftaran berhasil diambil.', $jenisPendaftaran);
    }

    /**
     * Update the specified jenis pendaftaran.
     */
    public function update(SaveJenisPendaftaranRequest $request, JenisPendaftaran $jenisPendaftaran): JsonResponse
    {
        $jenisPendaftaran = $this->jenisPendaftaranService->update($jenisPendaftaran, $request->validated());

        return $this->successResponse('Jenis pendaftaran berhasil diperbarui.', $jenisPendaftaran);
    }

    /**
     * Remove the specified jenis pendaftaran.
     */
    public function destroy(JenisPendaftaran $jenisPendaftaran): JsonResponse
    {
        $this->jenisPendaftaranService->delete($jenisPendaftaran);

        return $this->successResponse('Jenis pendaftaran berhasil dihapus.');
    }
}
