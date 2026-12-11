<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Rsvp;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RsvpAdminController extends Controller
{
    public function dashboard(): Response
    {
        $rsvps = Rsvp::all();
        $day24 = $rsvps->where('attends_24', true);
        $day25 = $rsvps->where('attends_25', true);

        $drinks = $rsvps->pluck('drinks')->filter()->flatten(1)
            ->groupBy('type')
            ->map(fn ($items, $type) => [
                'type' => $type,
                'label' => Rsvp::DRINK_TYPES[$type] ?? $type,
                'bottles' => $items->sum('quantity'),
                'details' => $items->groupBy('volume')
                    ->map(fn ($v, $volume) => ['volume' => $volume, 'bottles' => $v->sum('quantity')])
                    ->values(),
            ])->values();

        return Inertia::render('dashboard', [
            'stats' => [
                'families' => $rsvps->count(),
                'adults' => $rsvps->sum('adults'),
                'children' => $rsvps->sum('children'),
                'people' => $rsvps->sum('total_people'),
                'day24' => ['families' => $day24->count(), 'people' => $day24->sum('total_people')],
                'day25' => ['families' => $day25->count(), 'people' => $day25->sum('total_people')],
                'dishes' => $rsvps->sum(fn ($r) => count($r->dishes ?? [])),
                'bottles' => $rsvps->sum(fn ($r) => collect($r->drinks ?? [])->sum('quantity')),
            ],
            'menu' => Rsvp::menu(),
            'drinks' => $drinks,
            'latest' => Rsvp::latest()->limit(5)->get(),
        ]);
    }

    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $day = $request->string('day')->toString();

        $rsvps = Rsvp::query()
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('companions', 'like', "%{$search}%")))
            ->when($day === '24', fn ($q) => $q->where('attends_24', true))
            ->when($day === '25', fn ($q) => $q->where('attends_25', true))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/rsvps', [
            'rsvps' => $rsvps,
            'filters' => ['search' => $search, 'day' => $day],
            'drinkTypes' => Rsvp::DRINK_TYPES,
        ]);
    }

    public function destroy(Rsvp $rsvp): RedirectResponse
    {
        $rsvp->delete();

        return back();
    }

    public function export(): StreamedResponse
    {
        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // BOM para o Excel abrir acentos corretamente
            fputcsv($out, ['Enviado em', 'Responsável', 'Adultos', 'Crianças', 'Total', 'Acompanhantes', 'Dia 24', 'Dia 25', 'Pratos', 'Bebidas', 'Recado'], ';');

            Rsvp::oldest()->each(function (Rsvp $r) use ($out) {
                fputcsv($out, [
                    $r->created_at->timezone('America/Sao_Paulo')->format('d/m/Y H:i'),
                    $r->name,
                    $r->adults,
                    $r->children,
                    $r->total_people,
                    $r->companions,
                    $r->attends_24 ? 'Sim' : 'Não',
                    $r->attends_25 ? 'Sim' : 'Não',
                    collect($r->dishes)->map(fn ($d) => Rsvp::DISH_CATEGORIES[$d['category']].': '.$d['name'])->implode(' | '),
                    collect($r->drinks)->map(fn ($d) => $d['quantity'].'x '.(Rsvp::DRINK_TYPES[$d['type']] ?? $d['type']).' '.$d['volume'])->implode(' | '),
                    $r->message,
                ], ';');
            });

            fclose($out);
        }, 'confirmacoes-natal-2026.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
