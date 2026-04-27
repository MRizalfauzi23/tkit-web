<?php

namespace App\Http\Controllers\Api\V1\Angket;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Angket\SaveAngketPertanyaanRequest;
use App\Models\AngketPertanyaan;
use App\Services\Angket\AngketPertanyaanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AngketPertanyaanController extends ApiController
{
    public function __construct(private readonly AngketPertanyaanService $angketPertanyaanService) {}

    /**
     * Display a listing of angket pertanyaan.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->angketPertanyaanService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data pertanyaan angket berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created angket pertanyaan.
     */
    public function store(SaveAngketPertanyaanRequest $request): JsonResponse
    {
        $angketPertanyaan = $this->angketPertanyaanService->create($request->validated());

        return $this->successResponse('Data bank soal berhasil disimpan.', $angketPertanyaan, [], 201);
    }

    /**
     * Display the specified angket pertanyaan.
     */
    public function show(AngketPertanyaan $angketPertanyaan): JsonResponse
    {
        return $this->successResponse('Detail pertanyaan angket berhasil diambil.', $angketPertanyaan->load('section.form'));
    }

    public function bankSoalDetail(AngketPertanyaan $angketPertanyaan): JsonResponse
    {
        $detail = $this->angketPertanyaanService->getBankSoalDetail($angketPertanyaan->load('section.form'));

        return $this->successResponse('Detail bank soal berhasil diambil.', $detail);
    }

    public function generateFromBank(Request $request, AngketPertanyaan $angketPertanyaan): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['text', 'textarea', 'radio', 'checkbox', 'select', 'boolean'])],
            'count' => ['required', 'integer', 'min:1', 'max:100'],
            'label_prefix' => ['nullable', 'string', 'max:120'],
        ]);

        $result = $this->angketPertanyaanService->generateSoalFromBank(
            $angketPertanyaan,
            (string) $validated['type'],
            (int) $validated['count'],
            isset($validated['label_prefix']) ? (string) $validated['label_prefix'] : null,
        );

        return $this->successResponse('Soal berhasil dibuat dari bank soal.', $result);
    }

    /**
     * Update the specified angket pertanyaan.
     */
    public function update(SaveAngketPertanyaanRequest $request, AngketPertanyaan $angketPertanyaan): JsonResponse
    {
        $angketPertanyaan = $this->angketPertanyaanService->update($angketPertanyaan, $request->validated());

        return $this->successResponse('Pertanyaan angket berhasil diperbarui.', $angketPertanyaan);
    }

    /**
     * Remove the specified angket pertanyaan.
     */
    public function destroy(AngketPertanyaan $angketPertanyaan): JsonResponse
    {
        $this->angketPertanyaanService->delete($angketPertanyaan);

        return $this->successResponse('Pertanyaan angket berhasil dihapus.');
    }
}
