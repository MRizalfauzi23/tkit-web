<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveEraportRaportRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (! $this->has('semester') || $this->input('semester') === null || $this->input('semester') === '') {
            $this->merge(['semester' => 1]);
        }
    }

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
        $raportId = $this->route('eraport_raport')?->id;
        $semester = (int) ($this->input('semester') ?? 1);

        return [
            'pendaftar_id' => [
                'required',
                'integer',
                'exists:pendaftars,id',
                Rule::unique('eraport_raports', 'pendaftar_id')
                    ->where(fn ($query) => $query
                        ->where('tahun_ajaran_id', $this->input('tahun_ajaran_id'))
                        ->where('semester', $semester))
                    ->ignore($raportId),
            ],
            'tahun_ajaran_id' => ['required', 'integer', 'exists:tahun_ajarans,id'],
            'kelas_id' => ['nullable', 'integer', 'exists:kelas,id'],
            'semester' => ['nullable', 'integer', 'between:1,2'],
            'status' => ['prohibited'],
            'catatan_wali_kelas' => ['nullable', 'string'],
            'catatan_kepala_sekolah' => ['nullable', 'string'],
            'berat_badan' => ['nullable', 'numeric', 'min:0', 'max:999.99'],
            'tinggi_badan' => ['nullable', 'integer', 'min:0', 'max:300'],
            'kehadiran_sakit' => ['nullable', 'integer', 'min:0', 'max:366'],
            'kehadiran_izin' => ['nullable', 'integer', 'min:0', 'max:366'],
            'kehadiran_alpha' => ['nullable', 'integer', 'min:0', 'max:366'],
            'details' => ['sometimes', 'array'],
            'details.*.eraport_indikator_id' => ['required_with:details', 'integer', 'exists:eraport_indikators,id'],
            'details.*.eraport_skala_capaian_id' => ['nullable', 'integer', 'exists:eraport_skala_capaians,id'],
            'details.*.nilai' => ['nullable', 'integer', 'between:1,4'],
            'details.*.narasi' => ['nullable', 'string'],
            'details.*.urutan' => ['sometimes', 'integer', 'min:1'],
        ];
    }
}
