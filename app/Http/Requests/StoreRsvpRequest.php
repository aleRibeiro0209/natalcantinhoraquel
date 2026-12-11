<?php

namespace App\Http\Requests;

use App\Models\Rsvp;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRsvpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'dishes' => collect($this->input('dishes', []))
                ->filter(fn ($dish) => filled($dish['name'] ?? null))
                ->values()->all(),
            'drinks' => collect($this->input('drinks', []))
                ->filter(fn ($drink) => filled($drink['type'] ?? null))
                ->values()->all(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'adults' => ['required', 'integer', 'min:1', 'max:30'],
            'children' => ['required', 'integer', 'min:0', 'max:30'],
            'companions' => ['nullable', 'string', 'max:1000'],
            'attends_24' => ['boolean'],
            'attends_25' => ['boolean'],
            'dishes' => ['array', 'max:10'],
            'dishes.*.category' => ['required', Rule::in(array_keys(Rsvp::DISH_CATEGORIES))],
            'dishes.*.name' => ['required', 'string', 'max:120'],
            'drinks' => ['array', 'max:10'],
            'drinks.*.type' => ['required', Rule::in(array_keys(Rsvp::DRINK_TYPES))],
            'drinks.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'drinks.*.volume' => ['required', 'string', 'max:20'],
            'message' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if (! $this->boolean('attends_24') && ! $this->boolean('attends_25')) {
                $validator->errors()->add('attends_24', 'Selecione pelo menos um dos dias.');
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Conta pra gente quem está confirmando!',
            'adults.min' => 'É preciso pelo menos 1 adulto.',
            'dishes.*.name.required' => 'Informe o nome do prato.',
            'drinks.*.quantity.min' => 'Informe a quantidade de garrafas.',
            'drinks.*.volume.required' => 'Informe o volume de cada embalagem.',
        ];
    }
}
