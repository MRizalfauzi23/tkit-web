<?php

namespace App\Http\Requests\Api\V1\Eraport;

use Illuminate\Foundation\Http\FormRequest;

class PullClassroomRaportsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        return [
            'kelas_id' => ['required', 'integer', 'exists:kelas,id'],
            'tahun_ajaran_id' => ['required', 'integer', 'exists:tahun_ajarans,id'],
            'start_month' => ['required', 'date_format:Y-m'],
            'months_count' => ['sometimes', 'integer', 'min:1', 'max:3'],
            'overwrite_narasi' => ['sometimes', 'boolean'],
        ];
    }
}
