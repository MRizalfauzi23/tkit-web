<?php

namespace App\Http\Requests\Api\V1\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class ImportTahunAjaranRequest extends FormRequest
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
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'rows' => ['required', 'array', 'min:1'],
            'rows.*.id' => ['required', 'integer', 'min:1'],
            'rows.*.kode' => ['required', 'string', 'max:20'],
            'rows.*.nama' => ['required', 'string', 'max:100'],
            'rows.*.mulai' => ['required', 'date_format:Y-m-d'],
            'rows.*.akhir' => ['required', 'date_format:Y-m-d'],
            'rows.*.status' => ['required', 'string', 'in:Aktif,Tidak Aktif'],
        ];
    }

    /**
     * Configure validator instance.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $rows = $this->input('rows', []);

            foreach ($rows as $index => $row) {
                $mulai = strtotime((string) ($row['mulai'] ?? ''));
                $akhir = strtotime((string) ($row['akhir'] ?? ''));

                if ($mulai !== false && $akhir !== false && $akhir < $mulai) {
                    $validator->errors()->add(
                        "rows.{$index}.akhir",
                        'Tanggal akhir harus lebih besar atau sama dengan tanggal mulai.',
                    );
                }
            }
        });
    }
}

