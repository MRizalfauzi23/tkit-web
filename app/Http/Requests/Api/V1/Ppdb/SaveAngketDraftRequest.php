<?php

namespace App\Http\Requests\Api\V1\Ppdb;

use Illuminate\Foundation\Http\FormRequest;

class SaveAngketDraftRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ($user->role ?? null) !== 'pendaftar') {
            return false;
        }

        $pendaftar = $user->pendaftar()->first(['id', 'status_pembayaran']);
        if (! $pendaftar || $pendaftar->status_pembayaran !== 'sudah_bayar') {
            return false;
        }

        return (int) $this->input('pendaftar_id') === (int) $pendaftar->id;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        return [
            'pendaftar_id' => ['required', 'integer', 'exists:pendaftars,id'],
            'angket_form_id' => ['required', 'integer', 'exists:angket_forms,id'],
            'angket_pertanyaan_id' => ['required', 'integer', 'exists:angket_pertanyaans,id'],
            'jawaban_value' => ['nullable', 'string'],
            'jawaban_json' => ['nullable', 'array'],
            'followup_value' => ['nullable', 'string'],
        ];
    }
}
