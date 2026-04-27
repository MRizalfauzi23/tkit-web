<?php

namespace App\Http\Requests\Api\V1\Angket;

use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveAngketSectionRequest extends FormRequest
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
        $angketSection = $this->route('angket_section');

        return [
            'angket_form_id' => ['required', 'integer', 'exists:angket_forms,id'],
            'kode' => [
                'required',
                'string',
                'max:30',
                Rule::unique('angket_sections', 'kode')
                    ->where(fn (Builder $query): Builder => $query->where('angket_form_id', $this->integer('angket_form_id')))
                    ->ignore($angketSection),
            ],
            'nama' => ['required', 'string', 'max:150'],
            'urutan' => [
                'required',
                'integer',
                'min:1',
                Rule::unique('angket_sections', 'urutan')
                    ->where(fn (Builder $query): Builder => $query->where('angket_form_id', $this->integer('angket_form_id')))
                    ->ignore($angketSection),
            ],
            'is_active' => ['sometimes', 'boolean'],
            'keterangan' => ['nullable', 'string'],
        ];
    }
}
