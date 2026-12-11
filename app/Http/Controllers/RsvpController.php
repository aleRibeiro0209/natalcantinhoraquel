<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRsvpRequest;
use App\Models\Rsvp;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RsvpController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('welcome', [
            'menu' => fn () => Rsvp::menu(),
            'deadline' => [
                'date' => Rsvp::deadline()->toDateString(),
                'open' => Rsvp::acceptingResponses(),
                'daysLeft' => Rsvp::daysLeft(),
            ],
        ]);
    }

    public function store(StoreRsvpRequest $request): RedirectResponse
    {
        if (! Rsvp::acceptingResponses()) {
            throw ValidationException::withMessages([
                'deadline' => 'O prazo para confirmar presença terminou em '.Rsvp::deadline()->translatedFormat('d/m').'.',
            ]);
        }

        $data = $request->validated();

        // A contribuição de pratos e bebidas é só para a noite do dia 24.
        if (! ($data['attends_24'] ?? false)) {
            $data['dishes'] = [];
            $data['drinks'] = [];
        }

        Rsvp::create($data);

        return to_route('home');
    }
}
