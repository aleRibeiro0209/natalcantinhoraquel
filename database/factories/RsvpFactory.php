<?php

namespace Database\Factories;

use App\Models\Rsvp;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Rsvp>
 */
class RsvpFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'adults' => fake()->numberBetween(1, 4),
            'children' => fake()->numberBetween(0, 3),
            'companions' => fake()->firstName().', '.fake()->firstName(),
            'attends_24' => true,
            'attends_25' => fake()->boolean(),
            'dishes' => [['category' => 'salgado', 'name' => 'Salpicão']],
            'drinks' => [['type' => 'refrigerante', 'quantity' => 2, 'volume' => '2L']],
        ];
    }
}
