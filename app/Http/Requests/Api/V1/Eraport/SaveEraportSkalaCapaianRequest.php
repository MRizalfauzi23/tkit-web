<?php

namespace App\Http\Requests\Api\V1\Eraport;

use App\Models\EraportSkalaCapaian;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveEraportSkalaCapaianRequest extends FormRequest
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
                'max:20',
                Rule::unique('eraport_skala_capaians', 'kode')->ignore($this->route('eraport_skala_capaian')),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'nilai' => [
                'required',
                'integer',
                'between:1,4',
                Rule::unique('eraport_skala_capaians', 'nilai')->ignore($this->route('eraport_skala_capaian')),
            ],
            'deskripsi' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $nilai = $this->input('nilai');
            if ($nilai === null) {
                return;
            }

            $newNilai = (int) $nilai;
            $currentId = $this->route('eraport_skala_capaian')?->id;

            $exists = EraportSkalaCapaian::query()
                ->when($currentId !== null, fn ($query) => $query->whereKeyNot($currentId))
                ->where('nilai', $newNilai)
                ->exists();

            if ($exists) {
                $validator->errors()->add(
                    'nilai',
                    'Nilai sudah dipakai pada skala capaian lain.',
                );
            }
        });
    }
}
