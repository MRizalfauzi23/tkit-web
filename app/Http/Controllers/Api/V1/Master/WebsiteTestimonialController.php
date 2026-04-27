<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveWebsiteTestimonialRequest;
use App\Models\WebsiteTestimonial;
use App\Services\Master\WebsiteTestimonialService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebsiteTestimonialController extends ApiController
{
    public function __construct(private readonly WebsiteTestimonialService $service) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->service->paginate($request->integer('per_page', 10));

        return $this->successResponse('Data testimoni berhasil diambil.', $paginator->items(), $this->paginationMeta($paginator));
    }

    public function store(SaveWebsiteTestimonialRequest $request): JsonResponse
    {
        $item = $this->service->create($request->validated());

        return $this->successResponse('Testimoni berhasil dibuat.', $item, [], 201);
    }

    public function show(WebsiteTestimonial $website_testimonial): JsonResponse
    {
        return $this->successResponse('Detail testimoni berhasil diambil.', $website_testimonial);
    }

    public function update(SaveWebsiteTestimonialRequest $request, WebsiteTestimonial $website_testimonial): JsonResponse
    {
        $item = $this->service->update($website_testimonial, $request->validated());

        return $this->successResponse('Testimoni berhasil diperbarui.', $item);
    }

    public function destroy(WebsiteTestimonial $website_testimonial): JsonResponse
    {
        $this->service->delete($website_testimonial);

        return $this->successResponse('Testimoni berhasil dihapus.');
    }
}

