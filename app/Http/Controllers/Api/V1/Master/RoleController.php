<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveRoleRequest;
use App\Models\Role;
use App\Services\Master\RoleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoleController extends ApiController
{
    public function __construct(private readonly RoleService $roleService) {}

    /**
     * Display a listing of role.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->roleService->paginate($request->integer('per_page', 10));

        return $this->successResponse(
            'Data role berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created role.
     */
    public function store(SaveRoleRequest $request): JsonResponse
    {
        $role = $this->roleService->create($request->validated());

        return $this->successResponse('Role berhasil dibuat.', $role, [], 201);
    }

    /**
     * Display the specified role.
     */
    public function show(Role $role): JsonResponse
    {
        return $this->successResponse('Detail role berhasil diambil.', $role->load('permissions'));
    }

    /**
     * Update the specified role.
     */
    public function update(SaveRoleRequest $request, Role $role): JsonResponse
    {
        $role = $this->roleService->update($role, $request->validated());

        return $this->successResponse('Role berhasil diperbarui.', $role);
    }

    /**
     * Remove the specified role.
     */
    public function destroy(Role $role): JsonResponse
    {
        $this->roleService->delete($role);

        return $this->successResponse('Role berhasil dihapus.');
    }
}
