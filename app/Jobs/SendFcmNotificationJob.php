<?php

namespace App\Jobs;

use App\Services\Notification\FcmDeviceTokenService;
use App\Services\Notification\FcmHttpService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;

class SendFcmNotificationJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /**
     * @var array<int, int>
     */
    public array $backoff = [10, 30, 60];

    /**
     * @param array<int, int> $userIds
     * @param array<string, string> $notification
     * @param array<string, scalar|null> $data
     */
    public function __construct(
        public readonly array $userIds,
        public readonly array $notification,
        public readonly array $data = [],
    ) {}

    public function handle(FcmDeviceTokenService $tokenService, FcmHttpService $fcmHttpService): void
    {
        $tokens = $tokenService->activeTokensForUsers($this->userIds);

        if ($tokens->isEmpty()) {
            return;
        }

        $tokens->each(function (string $token) use ($fcmHttpService): void {
            $result = $fcmHttpService->sendToToken($token, $this->notification, $this->data);

            if (! $result['success']) {
                Log::warning('FCM push gagal dikirim.', [
                    'invalid_token' => $result['invalid_token'],
                    'error' => $result['error'],
                    'response' => $result['response'],
                ]);
            }
        });
    }
}

