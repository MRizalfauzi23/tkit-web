<?php

namespace App\Http\Controllers\Api\V1\Ppdb;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Ppdb\SubmitPendaftaranRequest;
use App\Services\Ppdb\PendaftaranService;
use Illuminate\Http\JsonResponse;

class PendaftaranController extends ApiController
{
    public function __construct(private readonly PendaftaranService $pendaftaranService) {}

    /**
     * Submit data pendaftaran PPDB dan generate akun pendaftar.
     */
    public function submit(SubmitPendaftaranRequest $request): JsonResponse
    {
        $result = $this->pendaftaranService->submit($request->validated());

        return $this->successResponse('Pendaftaran berhasil dikirim.', $result, [], 201);
    }
}
