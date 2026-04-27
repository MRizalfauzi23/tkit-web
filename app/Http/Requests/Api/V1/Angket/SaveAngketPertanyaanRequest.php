<?php

namespace App\Http\Requests\Api\V1\Angket;

use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveAngketPertanyaanRequest extends FormRequest
{
    /**
     * Normalize payload before validation.
     */
    protected function prepareForValidation(): void
    {
        $hasFollowup = filter_var($this->input('has_followup', false), FILTER_VALIDATE_BOOL);
        $rawTipe = $this->input('tipe_pertanyaan');
        $tipeList = [];
        $rawJumlahPerTipe = $this->input('jumlah_soal_per_tipe');
        $jumlahPerTipe = [];

        if (is_array($rawTipe)) {
            $tipeList = $rawTipe;
        } elseif (is_string($rawTipe)) {
            $decoded = json_decode($rawTipe, true);
            if (is_array($decoded)) {
                $tipeList = $decoded;
            } else {
                $tipeList = explode(',', $rawTipe);
            }
        }

        $normalizedTipe = array_values(array_unique(array_filter(array_map(
            static fn ($item): string => trim((string) $item),
            $tipeList,
        ), static fn ($item): bool => $item !== '')));

        if (is_array($rawJumlahPerTipe)) {
            $jumlahPerTipe = $rawJumlahPerTipe;
        } elseif (is_string($rawJumlahPerTipe)) {
            $decodedJumlah = json_decode($rawJumlahPerTipe, true);
            if (is_array($decodedJumlah)) {
                $jumlahPerTipe = $decodedJumlah;
            }
        }

        $normalizedJumlahPerTipe = [];
        foreach ($jumlahPerTipe as $key => $value) {
            $typeKey = trim((string) $key);
            if ($typeKey === '') {
                continue;
            }
            $normalizedJumlahPerTipe[$typeKey] = (int) $value;
        }

        if (! $hasFollowup) {
            $this->merge([
                'followup_label' => null,
                'followup_input_type' => null,
                'followup_required' => false,
            ]);
        }

        $this->merge([
            'tipe_pertanyaan' => $normalizedTipe,
            'jumlah_soal_per_tipe' => $normalizedJumlahPerTipe,
        ]);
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
        $angketPertanyaan = $this->route('angket_pertanyaan');

        return [
            'angket_section_id' => ['required', 'integer', 'exists:angket_sections,id'],
            'jumlah_soal' => ['nullable', 'integer', 'min:1', 'max:100'],
            'jumlah_soal_per_tipe' => ['nullable', 'array'],
            'jumlah_soal_per_tipe.*' => ['nullable', 'integer', 'min:1', 'max:100'],
            'kode' => [
                'nullable',
                'string',
                'max:30',
                Rule::unique('angket_pertanyaans', 'kode')
                    ->where(fn (Builder $query): Builder => $query->where('angket_section_id', $this->integer('angket_section_id')))
                    ->ignore($angketPertanyaan),
            ],
            'label_pertanyaan' => ['nullable', 'string'],
            'tipe_pertanyaan' => ['required', 'array', 'min:1'],
            'tipe_pertanyaan.*' => [Rule::in(['text', 'textarea', 'radio', 'checkbox', 'select', 'boolean'])],
            'is_required' => ['sometimes', 'boolean'],
            'urutan' => [
                'nullable',
                'integer',
                'min:1',
                Rule::unique('angket_pertanyaans', 'urutan')
                    ->where(fn (Builder $query): Builder => $query->where('angket_section_id', $this->integer('angket_section_id')))
                    ->ignore($angketPertanyaan),
            ],
            'opsi_jawaban' => ['nullable', 'array'],
            'placeholder' => ['nullable', 'string', 'max:255'],
            'help_text' => ['nullable', 'string'],
            'has_followup' => ['sometimes', 'boolean'],
            'followup_label' => ['nullable', 'string', 'max:255'],
            'followup_input_type' => ['nullable', Rule::in(['text', 'textarea', 'number'])],
            'followup_required' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * Add cross-field validation for question options and follow-up fields.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $tipeList = $this->input('tipe_pertanyaan', []);
            $opsi = $this->input('opsi_jawaban');

            if (is_array($tipeList)) {
                foreach ($tipeList as $tipe) {
                    if (in_array($tipe, ['radio', 'checkbox', 'select'], true)) {
                        if (is_array($opsi) && count($opsi) > 0 && count($opsi) < 2) {
                            $validator->errors()->add('opsi_jawaban', 'Tipe pilihan wajib memiliki minimal 2 opsi jawaban.');
                            break;
                        }
                    }
                }
            }
        });
    }
}
