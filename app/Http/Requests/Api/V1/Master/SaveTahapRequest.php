<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTahapRequest extends FormRequest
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
        $tahap = $this->route('tahap');

        return [
            'gelombang_ppdb_id' => ['required', 'integer', 'exists:gelombang_ppdbs,id'],
            'kode' => [
                'required',
                'string',
                'max:30',
                Rule::unique('tahaps', 'kode')
                    ->where(fn (Builder $query): Builder => $query->where('gelombang_ppdb_id', $this->integer('gelombang_ppdb_id')))
                    ->ignore($tahap),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'urutan' => [
                'required',
                'integer',
                'min:1',
                Rule::unique('tahaps', 'urutan')
                    ->where(fn (Builder $query): Builder => $query->where('gelombang_ppdb_id', $this->integer('gelombang_ppdb_id')))
                    ->ignore($tahap),
            ],
            'tanggal_mulai' => ['nullable', 'date'],
            'tanggal_selesai' => ['nullable', 'date', 'after_or_equal:tanggal_mulai'],
            'is_active' => ['sometimes', 'boolean'],
            'keterangan' => ['nullable', 'string'],
        ];
    }
}
