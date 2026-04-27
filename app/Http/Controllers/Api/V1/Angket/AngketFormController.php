<?php

namespace App\Http\Controllers\Api\V1\Angket;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Angket\SaveAngketFormRequest;
use App\Models\AngketForm;
use App\Services\Angket\AngketFormService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AngketFormController extends ApiController
{
    public function __construct(private readonly AngketFormService $angketFormService) {}

    /**
     * Display a listing of angket forms.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->angketFormService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data form angket berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created angket form.
     */
    public function store(SaveAngketFormRequest $request): JsonResponse
    {
        $angketForm = $this->angketFormService->create($request->validated());

        return $this->successResponse('Form angket berhasil dibuat.', $angketForm, [], 201);
    }

    /**
     * Display the specified angket form.
     */
    public function show(AngketForm $angketForm): JsonResponse
    {
        return $this->successResponse('Detail form angket berhasil diambil.', $angketForm->load('sections.pertanyaans'));
    }

    /**
     * Update the specified angket form.
     */
    public function update(SaveAngketFormRequest $request, AngketForm $angketForm): JsonResponse
    {
        $angketForm = $this->angketFormService->update($angketForm, $request->validated());

        return $this->successResponse('Form angket berhasil diperbarui.', $angketForm);
    }

    /**
     * Remove the specified angket form.
     */
    public function destroy(AngketForm $angketForm): JsonResponse
    {
        $this->angketFormService->delete($angketForm);

        return $this->successResponse('Form angket berhasil dihapus.');
    }
}
