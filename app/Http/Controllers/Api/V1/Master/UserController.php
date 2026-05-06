<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SaveUserRequest;
use App\Models\Team;
use App\Models\User;
use App\Services\Master\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends ApiController
{
    public function __construct(private readonly UserService $userService) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->userService->paginate(
            $request->integer('per_page', 10),
            $request->user(),
        );

        return $this->successResponse(
            'Data users berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    public function store(SaveUserRequest $request): JsonResponse
    {
        $user = $this->userService->create($request->validated(), $request->user());

        return $this->successResponse('User berhasil dibuat.', $user, [], 201);
    }

    public function show(User $user): JsonResponse
    {
        return $this->successResponse('Detail user berhasil diambil.', $user->load(['teams:id,name,slug', 'roles:id,name,slug']));
    }

    public function update(SaveUserRequest $request, User $user): JsonResponse
    {
        $user = $this->userService->update($user, $request->validated(), $request->user());

        return $this->successResponse('User berhasil diperbarui.', $user);
    }

    public function destroy(User $user): JsonResponse
    {
        if ((int) $user->id === (int) auth()->id()) {
            abort(422, 'Akun yang sedang dipakai tidak bisa dihapus.');
        }

        $this->userService->delete($user);

        return $this->successResponse('User berhasil dihapus.');
    }

    public function teams(Request $request): JsonResponse
    {
        $query = Team::query()->orderByRaw('LOWER(name)');

        if (! $request->user()?->isSuperAdmin()) {
            $query->where('is_personal', false);
        }

        $teams = $query->get(['id', 'name', 'slug']);

        return $this->successResponse('Data teams berhasil diambil.', $teams);
    }
}
