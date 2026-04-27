<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveGelombangPpdbRequest extends FormRequest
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
        $gelombangPpdb = $this->route('gelombang_ppdb');

        return [
            'tahun_ajaran_id' => ['required', 'integer', 'exists:tahun_ajarans,id'],
            'kode' => [
                'required',
                'string',
                'max:30',
                Rule::unique('gelombang_ppdbs', 'kode')
                    ->where(fn (Builder $query): Builder => $query->where('tahun_ajaran_id', $this->integer('tahun_ajaran_id')))
                    ->ignore($gelombangPpdb),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'tanggal_mulai' => ['required', 'date'],
            'tanggal_selesai' => ['required', 'date', 'after_or_equal:tanggal_mulai'],
            'is_active' => ['sometimes', 'boolean'],
            'keterangan' => ['nullable', 'string'],
        ];
    }
}
