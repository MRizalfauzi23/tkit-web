<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;

class SaveEraportObservasiRequest extends FormRequest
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
            'pendaftar_id' => ['required', 'integer', 'exists:pendaftars,id'],
            'eraport_indikator_id' => ['nullable', 'integer', 'exists:eraport_indikators,id'],
            'guru_id' => ['prohibited'],
            'tanggal_observasi' => ['required', 'date'],
            'catatan' => ['required', 'string'],
            'bukti_url' => ['nullable', 'string', 'max:255'],
        ];
    }
}
