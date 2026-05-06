<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;

class SyncEraportDailyAssessmentMatrixRequest extends FormRequest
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
            'tanggal_penilaian' => ['required', 'date'],
            'rows' => ['required', 'array', 'min:1'],
            'rows.*.eraport_indikator_id' => ['required', 'integer', 'exists:eraport_indikators,id'],
            'rows.*.cells' => ['required', 'array', 'min:1'],
            'rows.*.cells.*.pendaftar_id' => ['required', 'integer', 'exists:pendaftars,id'],
            'rows.*.cells.*.nilai' => ['nullable', 'integer', 'between:1,4'],
            'rows.*.cells.*.catatan' => ['nullable', 'string'],
            'rows.*.cells.*.hapus' => ['nullable', 'boolean'],
        ];
    }
}
