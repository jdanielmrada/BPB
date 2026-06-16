<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\AfiController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LocaleController;
use Illuminate\Support\Facades\Route;

// Public
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/sobre-nosotros', [AboutController::class, 'index'])->name('about');

Route::prefix('afi')->name('afi.')->group(function () {
    Route::get('/', [AfiController::class, 'index'])->name('index');
    Route::get('/niveles/{level:slug}', [AfiController::class, 'level'])->name('level');
    Route::get('/estudiantes', [AfiController::class, 'students'])->name('students');
});

Route::prefix('eventos')->name('events.')->group(function () {
    Route::get('/', [EventController::class, 'index'])->name('index');
    Route::get('/{event:slug}', [EventController::class, 'show'])->name('show');
});

Route::get('/contacto', [ContactController::class, 'index'])->name('contact');

// Language switch
Route::get('/lang/{locale}', [LocaleController::class, 'switch'])
    ->where('locale', 'es|en')
    ->name('lang.switch');
