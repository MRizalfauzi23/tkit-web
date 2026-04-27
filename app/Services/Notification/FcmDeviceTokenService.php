<?php

namespace App\Services\Notification;

use App\Models\FcmDeviceToken;
use App\Models\User;
use Illuminate\Support\Collection;

class FcmDeviceTokenService
{
    public function register(User $user, array $payload, ?string $userAgent = null): FcmDeviceToken
    {
        $token = trim((string) ($payload['token'] ?? ''));
        $deviceName = trim((string) ($payload['device_name'] ?? ''));
        $platform = trim((string) ($payload['platform'] ?? ''));

        return FcmDeviceToken::query()->updateOrCreate(
            ['token' => $token],
            [
                'user_id' => $user->id,
                'device_name' => $deviceName !== '' ? $deviceName : null,
                'platform' => $platform !== '' ? $platform : null,
                'user_agent' => $userAgent !== null && trim($userAgent) !== '' ? trim($userAgent) : null,
                'last_seen_at' => now(),
                'revoked_at' => null,
            ],
        );
    }

    public function revoke(User $user, ?string $token = null): int
    {
        $query = FcmDeviceToken::query()
            ->where('user_id', $user->id)
            ->whereNull('revoked_at');

        $token = $token !== null ? trim($token) : null;
        if ($token !== null && $token !== '') {
            $query->where('token', $token);
        }

        return $query->update(['revoked_at' => now()]);
    }

    public function revokeByRawToken(string $token): int
    {
        $token = trim($token);
        if ($token === '') {
            return 0;
        }

        return FcmDeviceToken::query()
            ->where('token', $token)
            ->whereNull('revoked_at')
            ->update(['revoked_at' => now()]);
    }

    /**
     * @return Collection<int, string>
     */
    public function activeTokensForUsers(array $userIds): Collection
    {
        $ids = collect($userIds)
            ->map(fn ($id) => (int) $id)
            ->filter(fn ($id) => $id > 0)
            ->values()
            ->all();

        if ($ids === []) {
            return collect();
        }

        return FcmDeviceToken::query()
            ->active()
            ->whereIn('user_id', $ids)
            ->pluck('token');
    }
}

