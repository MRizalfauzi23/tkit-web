<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveWebsiteRegistrationInfoRequest;
use App\Models\WebsiteRegistrationInfo;
use App\Services\Master\WebsiteRegistrationInfoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebsiteRegistrationInfoController extends ApiController
{
    public function __construct(private readonly WebsiteRegistrationInfoService $service) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->service->paginate($request->integer('per_page', 10));

        return $this->successResponse('Data informasi pendaftaran berhasil diambil.', $paginator->items(), $this->paginationMeta($paginator));
    }

    public function store(SaveWebsiteRegistrationInfoRequest $request): JsonResponse
    {
        $item = $this->service->create($request->validated());

        return $this->successResponse('Informasi pendaftaran berhasil dibuat.', $item, [], 201);
    }

    public function show(WebsiteRegistrationInfo $website_registration_info): JsonResponse
    {
        return $this->successResponse('Detail informasi pendaftaran berhasil diambil.', $website_registration_info);
    }

    public function update(SaveWebsiteRegistrationInfoRequest $request, WebsiteRegistrationInfo $website_registration_info): JsonResponse
    {
        $item = $this->service->update($website_registration_info, $request->validated());

        return $this->successResponse('Informasi pendaftaran berhasil diperbarui.', $item);
    }

    public function destroy(WebsiteRegistrationInfo $website_registration_info): JsonResponse
    {
        $this->service->delete($website_registration_info);

        return $this->successResponse('Informasi pendaftaran berhasil dihapus.');
    }
}

