<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveWebsiteGalleryRequest;
use App\Models\WebsiteGallery;
use App\Services\Master\WebsiteGalleryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebsiteGalleryController extends ApiController
{
    public function __construct(private readonly WebsiteGalleryService $service) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->service->paginate($request->integer('per_page', 10));

        return $this->successResponse('Data galeri sekolah berhasil diambil.', $paginator->items(), $this->paginationMeta($paginator));
    }

    public function store(SaveWebsiteGalleryRequest $request): JsonResponse
    {
        $item = $this->service->create($request->validated());

        return $this->successResponse('Galeri sekolah berhasil dibuat.', $item, [], 201);
    }

    public function show(WebsiteGallery $website_gallery): JsonResponse
    {
        return $this->successResponse('Detail galeri sekolah berhasil diambil.', $website_gallery);
    }

    public function update(SaveWebsiteGalleryRequest $request, WebsiteGallery $website_gallery): JsonResponse
    {
        $item = $this->service->update($website_gallery, $request->validated());

        return $this->successResponse('Galeri sekolah berhasil diperbarui.', $item);
    }

    public function destroy(WebsiteGallery $website_gallery): JsonResponse
    {
        $this->service->delete($website_gallery);

        return $this->successResponse('Galeri sekolah berhasil dihapus.');
    }
}

