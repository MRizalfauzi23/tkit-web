<?php

namespace App\Http\Controllers\Api\V1\Eraport;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Eraport\SaveEraportObservasiRequest;
use App\Models\EraportObservasi;
use App\Services\Eraport\EraportObservasiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EraportObservasiController extends ApiController
{
    public function __construct(private readonly EraportObservasiService $observasiService) {}

    /**
     * Display a listing of observasi.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only([
            'pendaftar_id',
            'eraport_indikator_id',
        ]);
        $paginator = $this->observasiService->paginate(
            $request->integer('per_page', 10),
            $filters,
        );

        return $this->successResponse(
            'Data observasi e-raport berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created observasi.
     */
    public function store(SaveEraportObservasiRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $payload['guru_id'] = $request->user()?->id;

        $observasi = $this->observasiService->create($payload);

        return $this->successResponse('Observasi e-raport berhasil dibuat.', $observasi, [], 201);
    }

    /**
     * Display the specified observasi.
     */
    public function show(EraportObservasi $eraportObservasi): JsonResponse
    {
        return $this->successResponse(
            'Detail observasi e-raport berhasil diambil.',
            $eraportObservasi->load([
                'pendaftar:id,nama_lengkap,nomor_pendaftaran',
                'indikator:id,eraport_aspek_id,kode,indikator',
                'indikator.aspek:id,kode,nama',
                'guru:id,name,email',
            ]),
        );
    }

    /**
     * Update the specified observasi.
     */
    public function update(
        SaveEraportObservasiRequest $request,
        EraportObservasi $eraportObservasi
    ): JsonResponse {
        $observasi = $this->observasiService->update($eraportObservasi, $request->validated());

        return $this->successResponse('Observasi e-raport berhasil diperbarui.', $observasi);
    }

    /**
     * Remove the specified observasi.
     */
    public function destroy(EraportObservasi $eraportObservasi): JsonResponse
    {
        $this->observasiService->delete($eraportObservasi);

        return $this->successResponse('Observasi e-raport berhasil dihapus.');
    }
}
