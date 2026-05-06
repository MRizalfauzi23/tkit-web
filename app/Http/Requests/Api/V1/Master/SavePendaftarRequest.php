<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SavePendaftarRequest extends FormRequest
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
        $pendaftar = $this->route('pendaftar');

        return [
            'rombel_id' => ['nullable', 'integer', 'exists:rombels,id'],
            'jenis_pendaftaran_id' => ['nullable', 'integer', Rule::exists('jenis_pendaftarans', 'id')->where('is_active', true)],
            'gelombang_ppdb_id' => ['required', 'integer', 'exists:gelombang_ppdbs,id'],
            'kelas_id' => ['nullable', 'integer', 'exists:kelas,id'],
            'jalur_pendaftaran' => ['nullable', 'string', 'max:100'],
            'status_seleksi' => ['sometimes', Rule::in(['draft', 'submit', 'verifikasi', 'lulus', 'tidak_lulus'])],
            'status_pembayaran' => ['sometimes', Rule::in(['belum_bayar', 'sudah_bayar', 'gagal'])],
            'nik' => ['nullable', 'digits:16', Rule::unique('pendaftars', 'nik')->ignore($pendaftar)],
            'nama_lengkap' => ['required', 'string', 'max:150'],
            'nama_panggilan' => ['nullable', 'string', 'max:100'],
            'hobi' => ['nullable', 'string', 'max:150'],
            'cita_cita' => ['nullable', 'string', 'max:150'],
            'jenis_kelamin' => ['required', Rule::in(['L', 'P'])],
            'tanggal_lahir' => ['required', 'date'],
            'tempat_lahir' => ['required', 'string', 'max:100'],
            'alamat' => ['required', 'string'],
            'provinsi_code' => ['nullable', 'string', 'size:2', 'exists:indonesia_provinces,code'],
            'provinsi_nama' => ['nullable', 'string', 'max:255'],
            'kabupaten_code' => ['nullable', 'string', 'size:4', 'exists:indonesia_cities,code'],
            'kabupaten_nama' => ['nullable', 'string', 'max:255'],
            'kecamatan_code' => ['nullable', 'string', 'size:6', 'exists:indonesia_districts,code'],
            'kecamatan_nama' => ['nullable', 'string', 'max:255'],
            'desa_code' => ['nullable', 'string', 'size:10', 'exists:indonesia_villages,code'],
            'desa_nama' => ['nullable', 'string', 'max:255'],
            'asal_sekolah_tipe' => ['required', Rule::in(['almultazam', 'lainnya'])],
            'asal_sekolah_lainnya' => ['nullable', 'required_if:asal_sekolah_tipe,lainnya', 'string', 'max:150'],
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
            'sdm_status' => ['nullable', Rule::in(['ya', 'tidak', 'lainnya'])],
            'sdm_unit_kerja' => ['nullable', 'required_if:is_sdm_almultazam,1', 'string', 'max:150'],
        ];
    }
}
