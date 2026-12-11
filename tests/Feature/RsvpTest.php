<?php

use App\Models\Rsvp;
use App\Models\User;
use Illuminate\Support\Carbon;

// Data fixa dentro do prazo, para os testes não quebrarem depois de 22/12.
beforeEach(fn () => $this->travelTo(Carbon::parse('2026-12-11 10:00', 'America/Sao_Paulo')));

it('shows the landing page with the live menu', function () {
    Rsvp::factory()->create(['dishes' => [['category' => 'doce', 'name' => 'Pavê de chocolate']]]);
    Rsvp::factory()->create(['dishes' => [['category' => 'doce', 'name' => 'pave de  chocolate ']]]);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('welcome')
            ->where('menu.doce.0.count', 2));
});

it('stores a confirmation', function () {
    $this->post('/confirmar', [
        'name' => 'Raquel Silva',
        'adults' => 5,
        'children' => 3,
        'companions' => 'João, Bia',
        'attends_24' => true,
        'attends_25' => true,
        'dishes' => [['category' => 'salgado', 'name' => 'Salpicão'], ['category' => 'doce', 'name' => '']],
        'drinks' => [['type' => 'suco', 'quantity' => 3, 'volume' => '2L']],
    ])->assertRedirect('/');

    $rsvp = Rsvp::sole();
    expect($rsvp->total_people)->toBe(8)
        ->and($rsvp->points)->toBe(6.5)
        ->and($rsvp->suggested_contributions)->toBe(3)
        ->and($rsvp->dishes)->toHaveCount(1);
});

it('requires a name and at least one day', function () {
    $this->post('/confirmar', ['name' => '', 'adults' => 1, 'children' => 0, 'attends_24' => false, 'attends_25' => false])
        ->assertSessionHasErrors(['name', 'attends_24']);
});

it('drops contributions when only attending on the 25th', function () {
    $this->post('/confirmar', [
        'name' => 'Tia Cida', 'adults' => 1, 'children' => 0,
        'attends_24' => false, 'attends_25' => true,
        'dishes' => [['category' => 'doce', 'name' => 'Pudim']],
    ])->assertRedirect('/');

    expect(Rsvp::sole()->dishes)->toBe([]);
});

it('suggests contributions per 3 points rounded up', function (int $adults, int $children, int $expected) {
    expect(Rsvp::suggestionFor($adults, $children))->toBe($expected);
})->with([[2, 1, 1], [4, 0, 2], [5, 3, 3], [1, 0, 1]]);

it('protects the admin panel', function () {
    $this->get('/admin/confirmacoes')->assertRedirect('/login');
    $this->get('/register')->assertNotFound();
});

it('lets the admin see, export and delete confirmations', function () {
    $rsvp = Rsvp::factory()->create(['name' => 'Família Rocha']);
    $this->actingAs(User::factory()->create());

    $this->get('/dashboard')->assertOk()->assertInertia(fn ($page) => $page->where('stats.families', 1));
    $this->get('/admin/confirmacoes?search=Rocha')->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/rsvps')->where('rsvps.total', 1));
    expect($this->get('/admin/confirmacoes/exportar')->streamedContent())->toContain('Família Rocha');
    $this->delete("/admin/confirmacoes/{$rsvp->id}")->assertRedirect();
    expect(Rsvp::count())->toBe(0);
});

it('accepts confirmations until the end of December 22 (Brasília time)', function () {
    $payload = ['name' => 'Última hora', 'adults' => 1, 'children' => 0, 'attends_24' => true, 'attends_25' => false];

    $this->travelTo(Carbon::parse('2026-12-22 23:59:00', 'America/Sao_Paulo'));
    $this->post('/confirmar', $payload)->assertSessionHasNoErrors();
    $this->get('/')->assertInertia(fn ($page) => $page->where('deadline.open', true)->where('deadline.daysLeft', 0));

    $this->travelTo(Carbon::parse('2026-12-23 00:00:01', 'America/Sao_Paulo'));
    $this->post('/confirmar', $payload)->assertSessionHasErrors('deadline');
    $this->get('/')->assertInertia(fn ($page) => $page->where('deadline.open', false)->where('deadline.date', '2026-12-22'));

    expect(Rsvp::count())->toBe(1);
});
