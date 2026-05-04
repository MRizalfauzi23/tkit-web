<?php

namespace App\Http\Requests\Api\V1\Ppdb;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SubmitPendaftaranRequest extends FormRequest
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
            'rombel_id' => ['required', 'integer', 'exists:rombels,id'],
            'jenis_pendaftaran_id' => ['nullable', 'integer', Rule::exists('jenis_pendaftarans', 'id')->where('is_active', true)],
            'gelombang_ppdb_id' => ['required', 'integer', 'exists:gelombang_ppdbs,id'],
            'kelas_id' => ['nullable', 'integer', 'exists:kelas,id'],
            'jalur_pendaftaran' => ['nullable', 'string', 'max:100'],
            'nik' => ['nullable', 'digits:16', Rule::unique('pendaftars', 'nik')],
            'nama_lengkap' => ['required', 'string', 'max:150'],
            'nama_panggilan' => ['nullable', 'string', 'max:100'],
            'hobi' => ['nullable', 'string', 'max:150'],
            'cita_cita' => ['nullable', 'string', 'max:150'],
            'jenis_kelamin' => ['required', Rule::in(['L', 'P'])],
            'tanggal_lahir' => ['required', 'date'],
            'tempat_lahir' => ['required', 'string', 'max:100'],
            'alamat' => ['required', 'string'],
            'provinsi_code' => ['required', 'string', 'size:2', 'exists:indonesia_provinces,code'],
            'provinsi_nama' => ['required', 'string', 'max:255'],
            'kabupaten_code' => ['required', 'string', 'size:4', 'exists:indonesia_cities,code'],
            'kabupaten_nama' => ['required', 'string', 'max:255'],
            'kecamatan_code' => ['required', 'string', 'size:6', 'exists:indonesia_districts,code'],
            'kecamatan_nama' => ['required', 'string', 'max:255'],
            'desa_code' => ['required', 'string', 'size:10', 'exists:indonesia_villages,code'],
            'desa_nama' => ['required', 'string', 'max:255'],
            'asal_sekolah_tipe' => ['nullable', Rule::in(['almultazam', 'lainnya'])],
            'asal_sekolah_lainnya' => ['nullable', 'string', 'max:150'],
            'nama_ayah' => ['required', 'string', 'max:150'],
            'tempat_lahir_ayah' => ['nullable', 'string', 'max:100'],
            'tanggal_lahir_ayah' => ['nullable', 'date'],
            'pekerjaan_ayah' => ['nullable', 'string', 'max:150'],
            'penghasilan_ayah' => ['nullable', 'string', 'max:100'],
            'pendidikan_ayah' => ['nullable', 'string', 'max:100'],
            'no_hp_ayah' => ['required', 'string', 'max:20'],
            'nama_ibu' => ['required', 'string', 'max:150'],
            'tempat_lahir_ibu' => ['nullable', 'string', 'max:100'],
            'tanggal_lahir_ibu' => ['nullable', 'date'],
            'pekerjaan_ibu' => ['nullable', 'string', 'max:150'],
            'penghasilan_ibu' => ['nullable', 'string', 'max:100'],
            'pendidikan_ibu' => ['nullable', 'string', 'max:100'],
            'no_hp_ibu' => ['required', 'string', 'max:20'],
            'is_sdm_almultazam' => ['sometimes', 'boolean'],
            'sdm_unit_kerja' => ['nullable', 'required_if:is_sdm_almultazam,1', 'string', 'max:150'],
        ];
    }
}
