<?php

namespace App\Services\Master;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class UserService
{
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return User::query()
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function create(array $payload): User
    {
        return User::create($payload);
    }

    public function update(User $user, array $payload): User
    {
        if (!array_key_exists('password', $payload) || trim((string) $payload['password']) === '') {
            unset($payload['password']);
        }

        $user->update($payload);

        return $user->refresh();
    }

    public function delete(User $user): void
    {
        $user->delete();
    }
}
