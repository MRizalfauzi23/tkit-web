<?php

namespace App\Services\Master;

use App\Models\WebsiteTestimonial;
use Illuminate\Http\UploadedFile;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class WebsiteTestimonialService
{
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return WebsiteTestimonial::query()
            ->orderBy('display_order')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function create(array $payload): WebsiteTestimonial
    {
        if (($payload['image_url'] ?? null) instanceof UploadedFile) {
            $payload['image_url'] = $this->storeImage($payload['image_url']);
        }

        return WebsiteTestimonial::create($payload);
    }

    public function update(WebsiteTestimonial $item, array $payload): WebsiteTestimonial
    {
        if (($payload['image_url'] ?? null) instanceof UploadedFile) {
            $newPath = $this->storeImage($payload['image_url']);
            $this->deleteImage($item->image_url);
            $payload['image_url'] = $newPath;
        }

        $item->update($payload);

        return $item->refresh();
    }

    public function delete(WebsiteTestimonial $item): void
    {
        $this->deleteImage($item->image_url);
        $item->delete();
    }

    private function storeImage(UploadedFile $file): string
    {
        return $file->store('website/testimonials', 'public');
    }

    private function deleteImage(?string $imagePath): void
    {
        if (!is_string($imagePath) || $imagePath === '') {
            return;
        }

        if (Str::startsWith($imagePath, ['http://', 'https://', 'data:'])) {
            return;
        }

        $relativePath = Str::startsWith($imagePath, '/storage/')
            ? Str::after($imagePath, '/storage/')
            : ltrim($imagePath, '/');

        if ($relativePath !== '' && Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }
    }
}
