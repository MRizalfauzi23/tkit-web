<?php

namespace App\Http\Controllers\Api\V1\Ppdb;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Ppdb\SaveAngketDraftRequest;
use App\Http\Requests\Api\V1\Ppdb\SubmitAngketRequest;
use App\Services\Ppdb\AngketPengisianService;
use Illuminate\Http\JsonResponse;

class AngketController extends ApiController
{
    public function __construct(private readonly AngketPengisianService $angketPengisianService) {}

    /**
     * Save draft jawaban angket ke database.
     */
    public function saveDraft(SaveAngketDraftRequest $request): JsonResponse
    {
        $result = $this->angketPengisianService->saveDraft($request->validated());

        return $this->successResponse('Draft jawaban angket berhasil disimpan.', $result);
    }

    /**
     * Submit final jawaban angket.
     */
    public function submit(SubmitAngketRequest $request): JsonResponse
    {
        $result = $this->angketPengisianService->submit($request->validated());

        return $this->successResponse('Angket berhasil disubmit.', $result);
    }
}
