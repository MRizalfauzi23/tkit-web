<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveGelombangPpdbRequest;
use App\Models\GelombangPpdb;
use App\Services\Master\GelombangPpdbService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GelombangPpdbController extends ApiController
{
    public function __construct(private readonly GelombangPpdbService $gelombangPpdbService) {}

    /**
     * Display a listing of gelombang ppdb.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->gelombangPpdbService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data gelombang PPDB berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created gelombang ppdb.
     */
    public function store(SaveGelombangPpdbRequest $request): JsonResponse
    {
        $gelombangPpdb = $this->gelombangPpdbService->create($request->validated());

        return $this->successResponse('Gelombang PPDB berhasil dibuat.', $gelombangPpdb, [], 201);
    }

    /**
     * Display the specified gelombang ppdb.
     */
    public function show(GelombangPpdb $gelombangPpdb): JsonResponse
    {
        return $this->successResponse('Detail gelombang PPDB berhasil diambil.', $gelombangPpdb->load('tahunAjaran'));
    }

    /**
     * Update the specified gelombang ppdb.
     */
    public function update(SaveGelombangPpdbRequest $request, GelombangPpdb $gelombangPpdb): JsonResponse
    {
        $gelombangPpdb = $this->gelombangPpdbService->update($gelombangPpdb, $request->validated());

        return $this->successResponse('Gelombang PPDB berhasil diperbarui.', $gelombangPpdb);
    }

    /**
     * Remove the specified gelombang ppdb.
     */
    public function destroy(GelombangPpdb $gelombangPpdb): JsonResponse
    {
        $this->gelombangPpdbService->delete($gelombangPpdb);

        return $this->successResponse('Gelombang PPDB berhasil dihapus.');
    }
}
