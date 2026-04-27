<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Foundation\Http\FormRequest;

class SaveBiayaRequest extends FormRequest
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
            'tahun_ajaran_id' => ['required', 'integer', 'exists:tahun_ajarans,id'],
            'kelas_id' => ['nullable', 'integer', 'exists:kelas,id'],
            'gelombang_ppdb_id' => ['nullable', 'integer', 'exists:gelombang_ppdbs,id'],
            'jenis_pembayaran_id' => ['required', 'integer', 'exists:jenis_pembayarans,id'],
            'nominal' => ['required', 'numeric', 'min:0'],
            'tanggal_mulai_berlaku' => ['nullable', 'date'],
            'tanggal_selesai_berlaku' => ['nullable', 'date', 'after_or_equal:tanggal_mulai_berlaku'],
            'is_active' => ['sometimes', 'boolean'],
            'keterangan' => ['nullable', 'string'],
        ];
    }
}
