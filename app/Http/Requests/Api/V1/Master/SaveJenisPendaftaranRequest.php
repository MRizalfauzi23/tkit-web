<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveJenisPendaftaranRequest extends FormRequest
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
        $jenisPendaftaran = $this->route('jenis_pendaftaran');

        return [
            'kode' => [
                'required',
                'string',
                'max:20',
                Rule::unique('jenis_pendaftarans', 'kode')->ignore($jenisPendaftaran),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'prefix_kode' => ['required', 'string', 'max:20'],
            'padding_length' => ['required', 'integer', 'min:1', 'max:10'],
            'padding_char' => ['required', 'string', 'size:1'],
            'is_active' => ['sometimes', 'boolean'],
            'keterangan' => ['nullable', 'string'],
        ];
    }
}
