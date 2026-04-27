<?php

namespace App\Services\Notification;

use App\Models\User;
use App\Notifications\PushInboxNotification;
use App\Jobs\SendFcmNotificationJob;
use Illuminate\Support\Facades\Notification;

class FcmNotificationDispatcher
{
    /**
     * @param array<int, int> $userIds
     * @param array<string, string> $notification
     * @param array<string, scalar|null> $data
     */
    public function dispatchToUsers(array $userIds, array $notification, array $data = []): void
    {
        $normalizedUserIds = collect($userIds)
            ->map(fn ($id) => (int) $id)
            ->filter(fn ($id) => $id > 0)
            ->values()
            ->all();

        if ($normalizedUserIds === []) {
            return;
        }

        $title = trim((string) ($notification['title'] ?? ''));
        $body = trim((string) ($notification['body'] ?? ''));

        if ($title === '' || $body === '') {
            return;
        }

        $users = User::query()
            ->whereIn('id', $normalizedUserIds)
            ->get(['id']);

        if ($users->isNotEmpty()) {
            Notification::sendNow($users, new PushInboxNotification($title, $body, $data));
        }

        SendFcmNotificationJob::dispatch(
            $normalizedUserIds,
            [
                'title' => $title,
                'body' => $body,
            ],
            $data,
        )->onQueue('default');
    }
}
