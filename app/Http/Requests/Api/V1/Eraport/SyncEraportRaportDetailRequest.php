<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;

class SyncEraportRaportDetailRequest extends FormRequest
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
            'details' => ['required', 'array', 'min:1'],
            'details.*.eraport_indikator_id' => ['required', 'integer', 'exists:eraport_indikators,id'],
            'details.*.eraport_skala_capaian_id' => ['nullable', 'integer', 'exists:eraport_skala_capaians,id'],
            'details.*.nilai' => ['nullable', 'integer', 'between:0,100'],
            'details.*.narasi' => ['nullable', 'string'],
            'details.*.urutan' => ['sometimes', 'integer', 'min:1'],
        ];
    }
}
