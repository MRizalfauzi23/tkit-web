<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SyncDefaultEraportIndikatorRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        return [
            'kelompok' => ['sometimes', Rule::in(['tk_a', 'tk_b', 'all'])],
            'mode' => ['sometimes', Rule::in(['upsert', 'reset-default'])],
        ];
    }
}
