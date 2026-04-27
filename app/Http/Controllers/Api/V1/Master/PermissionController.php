<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SavePermissionRequest;
use App\Models\Permission;
use App\Services\Master\PermissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PermissionController extends ApiController
{
    public function __construct(private readonly PermissionService $permissionService) {}

    /**
     * Display a listing of permission.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->permissionService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data permission berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created permission.
     */
    public function store(SavePermissionRequest $request): JsonResponse
    {
        $permission = $this->permissionService->create($request->validated());

        return $this->successResponse('Permission berhasil dibuat.', $permission, [], 201);
    }

    /**
     * Display the specified permission.
     */
    public function show(Permission $permission): JsonResponse
    {
        return $this->successResponse('Detail permission berhasil diambil.', $permission);
    }

    /**
     * Update the specified permission.
     */
    public function update(SavePermissionRequest $request, Permission $permission): JsonResponse
    {
        $permission = $this->permissionService->update($permission, $request->validated());

        return $this->successResponse('Permission berhasil diperbarui.', $permission);
    }

    /**
     * Remove the specified permission.
     */
    public function destroy(Permission $permission): JsonResponse
    {
        $this->permissionService->delete($permission);

        return $this->successResponse('Permission berhasil dihapus.');
    }
}
