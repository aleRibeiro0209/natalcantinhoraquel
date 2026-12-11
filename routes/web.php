<?php

use App\Http\Controllers\Admin\RsvpAdminController;
use App\Http\Controllers\RsvpController;
use Illuminate\Support\Facades\Route;

Route::get('/', [RsvpController::class, 'create'])->name('home');
Route::post('/confirmar', [RsvpController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('rsvp.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [RsvpAdminController::class, 'dashboard'])->name('dashboard');
    Route::get('admin/confirmacoes', [RsvpAdminController::class, 'index'])->name('admin.rsvps.index');
    Route::get('admin/confirmacoes/exportar', [RsvpAdminController::class, 'export'])->name('admin.rsvps.export');
    Route::delete('admin/confirmacoes/{rsvp}', [RsvpAdminController::class, 'destroy'])->name('admin.rsvps.destroy');
});

require __DIR__.'/settings.php';
