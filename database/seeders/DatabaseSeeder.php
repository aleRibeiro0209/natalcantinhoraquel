<?php

namespace Database\Seeders;

use App\Models\Rsvp;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@natal.test')],
            [
                'name' => 'Raquel',
                'password' => bcrypt(env('ADMIN_PASSWORD', 'natal2026')),
                'email_verified_at' => now(),
            ],
        );

        if (app()->isLocal() && Rsvp::count() === 0) {
            $examples = [
                ['Ana Souza', 2, 1, 'Pedro, Lia', [['doce', 'Pavê de chocolate'], ['salgado', 'Salpicão']]],
                ['Carlos Lima', 4, 0, 'Marta, João, Bia', [['doce', 'Pudim de leite'], ['salgado', 'Lasanha de frango']]],
                ['Tia Cida', 1, 0, null, [['doce', 'Torta de limão']]],
                ['Família Rocha', 5, 3, 'Zé, Nina, Léo, Duda, Gabi, Tom, Rafa', [['doce', 'Pavê de chocolate'], ['salgado', 'Salpicão'], ['salgado', 'Arroz à grega']]],
            ];

            foreach ($examples as [$name, $adults, $children, $companions, $dishes]) {
                Rsvp::create([
                    'name' => $name,
                    'adults' => $adults,
                    'children' => $children,
                    'companions' => $companions,
                    'attends_24' => true,
                    'attends_25' => $adults > 2,
                    'dishes' => array_map(fn ($d) => ['category' => $d[0], 'name' => $d[1]], $dishes),
                    'drinks' => [['type' => 'refrigerante', 'quantity' => Rsvp::suggestionFor($adults, $children), 'volume' => '2L']],
                ]);
            }
        }
    }
}
