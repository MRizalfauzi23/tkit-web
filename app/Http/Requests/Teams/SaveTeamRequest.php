<?php

namespace App\Http\Requests\Teams;

use App\Models\Team;
use App\Rules\TeamName;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTeamRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Team|null $team */
        $team = $this->route('team');

        return [
            'name' => ['required', 'string', 'max:255', new TeamName],
            'domain' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^(?=.{1,255}$)(?!-)(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/i',
                Rule::unique('teams', 'domain')->ignore($team?->id),
            ],
        ];
    }
}
