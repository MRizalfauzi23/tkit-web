<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;

class SyncEraportRaportFromDailyAssessmentsRequest extends FormRequest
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
            'start_month' => ['required', 'date_format:Y-m'],
            'months_count' => ['sometimes', 'integer', 'min:1', 'max:12'],
            'overwrite_narasi' => ['sometimes', 'boolean'],
        ];
    }
}
