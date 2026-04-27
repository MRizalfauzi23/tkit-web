<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveEraportIndikatorRequest extends FormRequest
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
            'eraport_aspek_id' => ['required', 'integer', 'exists:eraport_aspeks,id'],
            'kode' => [
                'required',
                'string',
                'max:30',
                Rule::unique('eraport_indikators', 'kode')->ignore($this->route('eraport_indikator')),
            ],
            'kelompok' => ['required', 'string', 'max:30'],
            'semester' => ['nullable', 'integer', 'between:1,2'],
            'urutan' => ['sometimes', 'integer', 'min:1'],
            'urutan_cetak' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'indikator' => ['required', 'string'],
            'kategori' => ['nullable', 'string', 'max:150'],
            'sub_tahap' => ['nullable', 'string', 'max:150'],
            'is_active' => ['sometimes', 'boolean'],
            'keterangan' => ['nullable', 'string'],
        ];
    }
}
