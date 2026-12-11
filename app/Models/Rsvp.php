<?php

namespace App\Models;

use Database\Factories\RsvpFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class Rsvp extends Model
{
    /** @use HasFactory<RsvpFactory> */
    use HasFactory;

    public const DRINK_TYPES = [
        'refrigerante' => 'Refrigerante',
        'suco' => 'Suco',
        'cha' => 'Chá gelado',
    ];

    public const DISH_CATEGORIES = [
        'doce' => 'Doce',
        'salgado' => 'Salgado',
    ];

    protected $fillable = [
        'name', 'adults', 'children', 'companions',
        'attends_24', 'attends_25', 'dishes', 'drinks', 'message',
    ];

    protected $appends = ['total_people', 'points', 'suggested_contributions'];

    protected function casts(): array
    {
        return [
            'adults' => 'integer',
            'children' => 'integer',
            'attends_24' => 'boolean',
            'attends_25' => 'boolean',
            'dishes' => 'array',
            'drinks' => 'array',
        ];
    }

    public function getTotalPeopleAttribute(): int
    {
        return $this->adults + $this->children;
    }

    public function getPointsAttribute(): float
    {
        return self::pointsFor($this->adults, $this->children);
    }

    public function getSuggestedContributionsAttribute(): int
    {
        return self::suggestionFor($this->adults, $this->children);
    }

    /** Adulto = 1 ponto, criança até 12 anos = 0,5 ponto. */
    public static function pointsFor(int $adults, int $children): float
    {
        return $adults + $children * 0.5;
    }

    /** Cada grupo de até 3 pontos = 1 prato + 1 bebida (arredondado para cima). */
    public static function suggestionFor(int $adults, int $children): int
    {
        return (int) max(1, ceil(self::pointsFor($adults, $children) / 3));
    }

    /** Fim do prazo de confirmação: 23:59:59 do último dia, no horário de Brasília. */
    public static function deadline(): Carbon
    {
        return Carbon::parse(config('natal.deadline'), config('natal.timezone'))->endOfDay();
    }

    public static function acceptingResponses(): bool
    {
        return now()->lte(self::deadline());
    }

    /** Dias restantes até o prazo (0 = hoje é o último dia). */
    public static function daysLeft(): int
    {
        $today = now(config('natal.timezone'))->startOfDay();

        return (int) $today->diffInDays(self::deadline()->startOfDay(), false);
    }

    public static function normalizeDish(string $name): string
    {
        return (string) Str::of($name)->ascii()->lower()->squish();
    }

    /**
     * Cardápio colaborativo agrupado por categoria, com a contagem de confirmações.
     *
     * @return array<string, list<array{name: string, count: int}>>
     */
    public static function menu(): array
    {
        $menu = ['doce' => [], 'salgado' => []];

        /** @var Collection<int, array{category: string, name: string}> $dishes */
        $dishes = self::query()->whereNotNull('dishes')->pluck('dishes')->flatten(1);

        $dishes
            ->filter(fn ($dish) => isset($menu[$dish['category'] ?? null]) && filled($dish['name'] ?? null))
            ->groupBy(fn ($dish) => $dish['category'].'|'.self::normalizeDish($dish['name']))
            ->each(function (Collection $group) use (&$menu) {
                $first = $group->first();
                $menu[$first['category']][] = ['name' => Str::ucfirst(trim($first['name'])), 'count' => $group->count()];
            });

        foreach ($menu as $category => $items) {
            usort($items, fn ($a, $b) => [$b['count'], $a['name']] <=> [$a['count'], $b['name']]);
            $menu[$category] = $items;
        }

        return $menu;
    }
}
