<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveKelasRequest extends FormRequest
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
            'kode' => [
                'required',
                'string',
                'max:30',
                Rule::unique('kelas', 'kode')->ignore($this->route('kelas')),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'urutan' => ['sometimes', 'integer', 'min:1'],
            'kuota_pindahan' => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'is_active' => ['sometimes', 'boolean'],
            'keterangan' => ['nullable', 'string'],
        ];
    }
}
