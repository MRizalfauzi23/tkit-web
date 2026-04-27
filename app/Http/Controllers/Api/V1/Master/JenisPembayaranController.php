<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveJenisPembayaranRequest;
use App\Models\JenisPembayaran;
use App\Services\Master\JenisPembayaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JenisPembayaranController extends ApiController
{
    public function __construct(private readonly JenisPembayaranService $jenisPembayaranService) {}

    /**
     * Display a listing of jenis pembayaran.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->jenisPembayaranService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data jenis pembayaran berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created jenis pembayaran.
     */
    public function store(SaveJenisPembayaranRequest $request): JsonResponse
    {
        $jenisPembayaran = $this->jenisPembayaranService->create($request->validated());

        return $this->successResponse('Jenis pembayaran berhasil dibuat.', $jenisPembayaran, [], 201);
    }

    /**
     * Display the specified jenis pembayaran.
     */
    public function show(JenisPembayaran $jenisPembayaran): JsonResponse
    {
        return $this->successResponse('Detail jenis pembayaran berhasil diambil.', $jenisPembayaran);
    }

    /**
     * Update the specified jenis pembayaran.
     */
    public function update(SaveJenisPembayaranRequest $request, JenisPembayaran $jenisPembayaran): JsonResponse
    {
        $jenisPembayaran = $this->jenisPembayaranService->update($jenisPembayaran, $request->validated());

        return $this->successResponse('Jenis pembayaran berhasil diperbarui.', $jenisPembayaran);
    }

    /**
     * Remove the specified jenis pembayaran.
     */
    public function destroy(JenisPembayaran $jenisPembayaran): JsonResponse
    {
        $this->jenisPembayaranService->delete($jenisPembayaran);

        return $this->successResponse('Jenis pembayaran berhasil dihapus.');
    }
}
