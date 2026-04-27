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
            'min_nilai' => ['nullable', 'integer', 'between:0,100', 'required_with:max_nilai'],
            'max_nilai' => ['nullable', 'integer', 'between:0,100', 'required_with:min_nilai'],
            'urutan' => ['sometimes', 'integer', 'min:1'],
            'deskripsi' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $min = $this->input('min_nilai');
            $max = $this->input('max_nilai');

            if ($min !== null && $max !== null && (int) $min > (int) $max) {
                $validator->errors()->add('min_nilai', 'Nilai minimum tidak boleh lebih besar dari nilai maksimum.');
                return;
            }

            if ($min === null || $max === null) {
                return;
            }

            $newMin = (int) $min;
            $newMax = (int) $max;
            $currentId = $this->route('eraport_skala_capaian')?->id;

            $hasOverlap = EraportSkalaCapaian::query()
                ->when($currentId !== null, fn ($query) => $query->whereKeyNot($currentId))
                ->where(function ($query) use ($newMin, $newMax): void {
                    $query
                        ->whereRaw('COALESCE(min_nilai, 0) <= ?', [$newMax])
                        ->whereRaw('COALESCE(max_nilai, 100) >= ?', [$newMin]);
                })
                ->exists();

            if ($hasOverlap) {
                $validator->errors()->add(
                    'min_nilai',
                    'Rentang nilai bertabrakan dengan skala capaian lain. Gunakan rentang yang tidak overlap.',
                );
            }
        });
    }
}
