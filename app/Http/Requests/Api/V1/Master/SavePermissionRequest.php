<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SavePermissionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare data before validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->filled('slug')) {
            $this->merge([
                'slug' => strtolower((string) $this->input('slug')),
            ]);
        }

        if ($this->filled('url')) {
            $this->merge([
                'url' => trim((string) $this->input('url')),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        return [
            'header' => ['nullable', 'string', 'max:100'],
            'header_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'menu' => ['nullable', 'string', 'max:100'],
            'menu_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'submenu' => ['nullable', 'string', 'max:100'],
            'submenu_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'page_name' => ['required', 'string', 'max:120'],
            'page_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'icon' => ['nullable', 'string', 'max:120'],
            'name' => ['sometimes', 'nullable', 'string', 'max:100'],
            'slug' => [
                'nullable',
                'string',
                'max:100',
                'regex:/^[a-z0-9._-]+$/',
                Rule::unique('permissions', 'slug')->ignore($this->route('permission')),
            ],
            'url' => ['nullable', 'string', 'max:180'],
            'order_after_id' => ['nullable', 'integer', Rule::exists('permissions', 'id')],
            'max' => ['nullable', 'integer', 'min:0', 'max:1023'],
            'newtab' => ['sometimes', 'boolean'],
            'sidebar' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'boolean'],
            'description' => ['nullable', 'string', 'max:255'],
        ];
    }
}
