<?php

namespace App\Http\Controllers\Api\V1\Angket;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Angket\SaveAngketSectionRequest;
use App\Models\AngketSection;
use App\Services\Angket\AngketSectionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AngketSectionController extends ApiController
{
    public function __construct(private readonly AngketSectionService $angketSectionService) {}

    /**
     * Display a listing of angket sections.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->angketSectionService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data section angket berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created angket section.
     */
    public function store(SaveAngketSectionRequest $request): JsonResponse
    {
        $angketSection = $this->angketSectionService->create($request->validated());

        return $this->successResponse('Section angket berhasil dibuat.', $angketSection, [], 201);
    }

    /**
     * Display the specified angket section.
     */
    public function show(AngketSection $angketSection): JsonResponse
    {
        return $this->successResponse('Detail section angket berhasil diambil.', $angketSection->load('form', 'pertanyaans'));
    }

    /**
     * Update the specified angket section.
     */
    public function update(SaveAngketSectionRequest $request, AngketSection $angketSection): JsonResponse
    {
        $angketSection = $this->angketSectionService->update($angketSection, $request->validated());

        return $this->successResponse('Section angket berhasil diperbarui.', $angketSection);
    }

    /**
     * Remove the specified angket section.
     */
    public function destroy(AngketSection $angketSection): JsonResponse
    {
        $this->angketSectionService->delete($angketSection);

        return $this->successResponse('Section angket berhasil dihapus.');
    }
}
