<?php

namespace App\Http\Controllers\Api\V1\Notification;

use App\Http\Controllers\Api\V1\ApiController;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationInboxController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 401);

        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:20'],
        ]);

        $perPage = (int) ($validated['per_page'] ?? 10);

        $paginator = $user->notifications()
            ->latest()
            ->paginate($perPage);

        $items = collect($paginator->items())
            ->map(function ($notification): array {
                $data = is_array($notification->data) ? $notification->data : [];

                return [
                    'id' => (string) $notification->id,
                    'title' => (string) ($data['title'] ?? 'Notifikasi'),
                    'body' => (string) ($data['body'] ?? ''),
                    'category' => (string) ($data['category'] ?? 'general'),
                    'url' => (string) ($data['url'] ?? '/user/dashboard'),
                    'is_read' => $notification->read_at !== null,
                    'read_at' => $notification->read_at?->toIso8601String(),
                    'created_at' => $notification->created_at?->toIso8601String(),
                ];
            })
            ->values()
            ->all();

        return $this->successResponse(
            'Riwayat notifikasi berhasil diambil.',
            $items,
            $this->paginationMeta($paginator),
        );
    }

    public function markRead(Request $request, string $notificationId): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 401);

        $notification = $user->notifications()
            ->where('id', $notificationId)
            ->first();

        abort_if($notification === null, 404);

        if ($notification->read_at === null) {
            $notification->markAsRead();
        }

        return $this->successResponse('Notifikasi ditandai sudah dibaca.', [
            'id' => (string) $notification->id,
            'read_at' => $notification->read_at?->toIso8601String(),
        ]);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 401);

        $affected = $user->unreadNotifications()->update([
            'read_at' => now(),
            'updated_at' => now(),
        ]);

        return $this->successResponse('Semua notifikasi ditandai sudah dibaca.', [
            'affected' => (int) $affected,
        ]);
    }
}

