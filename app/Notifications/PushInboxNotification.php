<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PushInboxNotification extends Notification
{
    use Queueable;

    /**
     * @param array<string, scalar|null> $data
     */
    public function __construct(
        private readonly string $title,
        private readonly string $body,
        private readonly array $data = [],
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        $url = trim((string) ($this->data['url'] ?? '/user/dashboard'));
        $category = trim((string) ($this->data['category'] ?? 'general'));

        return [
            'title' => $this->title,
            'body' => $this->body,
            'category' => $category !== '' ? $category : 'general',
            'url' => $url !== '' ? $url : '/user/dashboard',
            'payload' => $this->data,
            'sent_at' => now()->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return $this->toDatabase($notifiable);
    }
}

