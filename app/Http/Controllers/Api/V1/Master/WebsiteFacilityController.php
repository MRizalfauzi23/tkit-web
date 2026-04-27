<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveWebsiteFacilityRequest;
use App\Models\WebsiteFacility;
use App\Services\Master\WebsiteFacilityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebsiteFacilityController extends ApiController
{
    public function __construct(private readonly WebsiteFacilityService $service) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->service->paginate($request->integer('per_page', 10));

        return $this->successResponse('Data sarana prasarana berhasil diambil.', $paginator->items(), $this->paginationMeta($paginator));
    }

    public function store(SaveWebsiteFacilityRequest $request): JsonResponse
    {
        $item = $this->service->create($request->validated());

        return $this->successResponse('Sarana prasarana berhasil dibuat.', $item, [], 201);
    }

    public function show(WebsiteFacility $website_facility): JsonResponse
    {
        return $this->successResponse('Detail sarana prasarana berhasil diambil.', $website_facility);
    }

    public function update(SaveWebsiteFacilityRequest $request, WebsiteFacility $website_facility): JsonResponse
    {
        $item = $this->service->update($website_facility, $request->validated());

        return $this->successResponse('Sarana prasarana berhasil diperbarui.', $item);
    }

    public function destroy(WebsiteFacility $website_facility): JsonResponse
    {
        $this->service->delete($website_facility);

        return $this->successResponse('Sarana prasarana berhasil dihapus.');
    }
}

