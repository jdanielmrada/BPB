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

// Private Gestor Auth Routes
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Gestor\FamiliaController;
use App\Http\Controllers\Gestor\PersonaController;
use App\Http\Controllers\Gestor\UsuarioGestorController;
use App\Http\Controllers\Gestor\CohorteController;
use App\Http\Controllers\Gestor\AfiStudentController;
use App\Http\Controllers\Gestor\ProyectoController;
use App\Http\Controllers\Auth\PasswordForceChangeController;

use App\Http\Controllers\Gestor\RoleController;
use App\Http\Controllers\Gestor\NivelController;
use App\Http\Controllers\Gestor\ModuloController;
use App\Http\Controllers\Gestor\MinisterioController;
use App\Http\Controllers\Gestor\EventoController;
use App\Http\Controllers\Gestor\CursoController;
use App\Http\Controllers\Gestor\CursoEdicionController;
use App\Http\Controllers\Gestor\CursoEdicionEstudianteController;
use App\Http\Controllers\Gestor\TutoriadoController;
use App\Http\Controllers\Gestor\SiteSettingController;

Route::get('/gestor/login', [LoginController::class, 'showLoginForm'])->name('login');
Route::post('/gestor/login', [LoginController::class, 'login']);

Route::prefix('gestor')->name('gestor.')->group(function () {
    Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

    Route::middleware('auth')->group(function () {
        // Dashboard — requires ver_dashboard (Super Admin bypasses via Gate::before).
        Route::get('/dashboard', function () {
            return inertia('Gestor/Dashboard');
        })->middleware('can:ver_dashboard')->name('dashboard');

        // Tutoriado — Dashboard y estadísticas de asignación pastoral.
        Route::get('/tutoriado', [TutoriadoController::class, 'dashboard'])
            ->middleware('can:gestionar_tutoriado')->name('tutoriado.dashboard');

        // Detalle de estadísticas (drilldown por categoría: total/con-tutor/sin-tutor/tutores-activos).
        Route::get('/tutoriado/detalle/{type}', [TutoriadoController::class, 'detalle'])
            ->middleware('can:gestionar_tutoriado')
            ->where('type', 'total|con-tutor|sin-tutor|tutores-activos')
            ->name('tutoriado.detalle');

        // Asignación pastoral — single (inline dropdown) y batch (modal).
        Route::post('/tutoriado/assign', [TutoriadoController::class, 'assign'])
            ->middleware('can:gestionar_tutoriado')->name('tutoriado.assign');
        Route::post('/tutoriado/batch-assign', [TutoriadoController::class, 'batchAssign'])
            ->middleware('can:gestionar_tutoriado')->name('tutoriado.batch-assign');

        // Configuración del sitio — datos de iglesia, redes, horarios.
        Route::get('/settings', [SiteSettingController::class, 'edit'])
            ->middleware('can:gestionar_cargos')->name('settings.edit');
        Route::put('/settings', [SiteSettingController::class, 'update'])
            ->middleware('can:gestionar_cargos')->name('settings.update');

        // Cambio obligatorio de contraseña — no requiere permiso explícito
        // para que un usuario no pueda quedar bloqueado por falta de permisos.
        Route::get('/cambiar-contrasena', [PasswordForceChangeController::class, 'showChangeForm'])->name('password.cambiar');
        Route::post('/cambiar-contrasena', [PasswordForceChangeController::class, 'updatePassword'])->name('password.update');

        // Personas — recurso descompuesto por permiso granular.
        // NOTE: /personas/search MUST be registered BEFORE /personas/{persona}
        // because the {persona} route would otherwise swallow "search" as a
        // model ID and 404 on route model binding.
        Route::get('/personas/search', [PersonaController::class, 'search'])
            ->name('personas.search');
        Route::get('/personas/cedula-check', [PersonaController::class, 'cedulaCheck'])
            ->name('personas.cedula-check');
        Route::get('/personas', [PersonaController::class, 'index'])
            ->middleware('can:ver_personas')->name('personas.index');
        Route::get('/personas/create', [PersonaController::class, 'create'])
            ->middleware('can:crear_personas')->name('personas.create');
        Route::post('/personas', [PersonaController::class, 'store'])
            ->middleware('can:crear_personas')->name('personas.store');
        Route::get('/personas/{persona}', [PersonaController::class, 'show'])
            ->middleware('can:ver_personas')->name('personas.show');
        Route::get('/personas/{persona}/edit', [PersonaController::class, 'edit'])
            ->middleware('can:editar_personas')->name('personas.edit');
        Route::put('/personas/{persona}', [PersonaController::class, 'update'])
            ->middleware('can:editar_personas')->name('personas.update');
        Route::delete('/personas/{persona}', [PersonaController::class, 'destroy'])
            ->middleware('can:eliminar_personas')->name('personas.destroy');

        // Familias — núcleo familiar con sync de miembros vía pivot.
        Route::get('/familias', [FamiliaController::class, 'index'])
            ->middleware('can:ver_familias')->name('familias.index');
        Route::get('/familias/create', [FamiliaController::class, 'create'])
            ->middleware('can:crear_familias')->name('familias.create');
        Route::post('/familias', [FamiliaController::class, 'store'])
            ->middleware('can:crear_familias')->name('familias.store');
        Route::get('/familias/{familia}', [FamiliaController::class, 'show'])
            ->middleware('can:ver_familias')->name('familias.show');
        Route::get('/familias/{familia}/edit', [FamiliaController::class, 'edit'])
            ->middleware('can:editar_familias')->name('familias.edit');
        Route::put('/familias/{familia}', [FamiliaController::class, 'update'])
            ->middleware('can:editar_familias')->name('familias.update');
        Route::delete('/familias/{familia}', [FamiliaController::class, 'destroy'])
            ->middleware('can:eliminar_familias')->name('familias.destroy');

        // Ministerios — CRUD con líder (FK) y servidores (pivot). El controlador
        // excluye explícitamente al líder del sync() del pivot para evitar duplicar
        // la misma persona entre la FK directa y la tabla ministerio_persona.
        Route::get('/ministerios', [MinisterioController::class, 'index'])
            ->middleware('can:ver_ministerios')->name('ministerios.index');
        Route::get('/ministerios/create', [MinisterioController::class, 'create'])
            ->middleware('can:crear_ministerios')->name('ministerios.create');
        Route::post('/ministerios', [MinisterioController::class, 'store'])
            ->middleware('can:crear_ministerios')->name('ministerios.store');
        Route::get('/ministerios/{ministerio}', [MinisterioController::class, 'show'])
            ->middleware('can:ver_ministerios')->name('ministerios.show');
        Route::get('/ministerios/{ministerio}/edit', [MinisterioController::class, 'edit'])
            ->middleware('can:editar_ministerios')->name('ministerios.edit');
        Route::put('/ministerios/{ministerio}', [MinisterioController::class, 'update'])
            ->middleware('can:editar_ministerios')->name('ministerios.update');
        Route::delete('/ministerios/{ministerio}', [MinisterioController::class, 'destroy'])
            ->middleware('can:eliminar_ministerios')->name('ministerios.destroy');

        // Eventos — CRUD con soft delete. Ver bajo ver_eventos, escritura bajo crear/editar/eliminar_eventos.
        Route::get('/eventos', [EventoController::class, 'index'])
            ->middleware('can:ver_eventos')->name('eventos.index');
        Route::get('/eventos/create', [EventoController::class, 'create'])
            ->middleware('can:crear_eventos')->name('eventos.create');
        Route::post('/eventos', [EventoController::class, 'store'])
            ->middleware('can:crear_eventos')->name('eventos.store');
        Route::get('/eventos/{evento}', [EventoController::class, 'show'])
            ->middleware('can:ver_eventos')->name('eventos.show');
        Route::get('/eventos/{evento}/edit', [EventoController::class, 'edit'])
            ->middleware('can:editar_eventos')->name('eventos.edit');
        Route::put('/eventos/{evento}', [EventoController::class, 'update'])
            ->middleware('can:editar_eventos')->name('eventos.update');
        Route::delete('/eventos/{evento}', [EventoController::class, 'destroy'])
            ->middleware('can:eliminar_eventos')->name('eventos.destroy');
        Route::patch('/eventos/{id}/restore', [EventoController::class, 'restore'])
            ->middleware('can:eliminar_eventos')->name('eventos.restore');

        // Cargos eclesiásticos y cuentas de usuario.
        Route::put('/personas/{persona}/cargo', [UsuarioGestorController::class, 'updateCargo'])
            ->middleware('can:gestionar_cargos')->name('personas.cargo.update');
        Route::post('/personas/{persona}/usuario', [UsuarioGestorController::class, 'storeUser'])
            ->middleware('can:gestionar_usuarios')->name('personas.usuario.store');
        Route::put('/personas/{persona}/usuario', [UsuarioGestorController::class, 'updateUser'])
            ->middleware('can:gestionar_usuarios')->name('personas.usuario.update');
        Route::patch('/personas/{persona}/usuario/toggle', [UsuarioGestorController::class, 'toggleAccess'])
            ->middleware('can:alternar_acceso')->name('personas.usuario.toggle');

        // Roles — toda la gestión bajo gestionar_roles.
        Route::get('/roles', [RoleController::class, 'index'])
            ->middleware('can:gestionar_roles')->name('roles.index');
        Route::get('/roles/create', [RoleController::class, 'create'])
            ->middleware('can:gestionar_roles')->name('roles.create');
        Route::post('/roles', [RoleController::class, 'store'])
            ->middleware('can:gestionar_roles')->name('roles.store');
        Route::get('/roles/{role}/edit', [RoleController::class, 'edit'])
            ->middleware('can:gestionar_roles')->name('roles.edit');
        Route::put('/roles/{role}', [RoleController::class, 'update'])
            ->middleware('can:gestionar_roles')->name('roles.update');
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])
            ->middleware('can:gestionar_roles')->name('roles.destroy');

        // AFI — Cohortes. Lectura bajo ver_afi; escritura bajo inscribir_estudiante.
        Route::get('/cohortes', [CohorteController::class, 'index'])
            ->middleware('can:ver_afi')->name('cohortes.index');
        Route::get('/cohortes/create', [CohorteController::class, 'create'])
            ->middleware('can:inscribir_estudiante')->name('cohortes.create');
        Route::post('/cohortes', [CohorteController::class, 'store'])
            ->middleware('can:inscribir_estudiante')->name('cohortes.store');
        Route::get('/cohortes/{cohorte}', [CohorteController::class, 'show'])
            ->middleware('can:ver_afi')->name('cohortes.show');
        Route::get('/cohortes/{cohorte}/edit', [CohorteController::class, 'edit'])
            ->middleware('can:inscribir_estudiante')->name('cohortes.edit');
        Route::put('/cohortes/{cohorte}', [CohorteController::class, 'update'])
            ->middleware('can:inscribir_estudiante')->name('cohortes.update');
        Route::delete('/cohortes/{cohorte}', [CohorteController::class, 'destroy'])
            ->middleware('can:inscribir_estudiante')->name('cohortes.destroy');

        // AFI — Inscripción de estudiantes. Toda la gestión bajo inscribir_estudiante.
        Route::get('/afi-estudiantes', [AfiStudentController::class, 'index'])
            ->middleware('can:inscribir_estudiante')->name('afi-estudiantes.index');
        Route::get('/afi-estudiantes/create', [AfiStudentController::class, 'create'])
            ->middleware('can:inscribir_estudiante')->name('afi-estudiantes.create');
        Route::post('/afi-estudiantes', [AfiStudentController::class, 'store'])
            ->middleware('can:inscribir_estudiante')->name('afi-estudiantes.store');
        Route::put('/afi-estudiantes/{afiEstudiante}', [AfiStudentController::class, 'update'])
            ->middleware('can:inscribir_estudiante')->name('afi-estudiantes.update');
        Route::delete('/afi-estudiantes/{afiEstudiante}', [AfiStudentController::class, 'destroy'])
            ->middleware('can:inscribir_estudiante')->name('afi-estudiantes.destroy');

        // AFI — Evaluación de proyectos. Toda la gestión bajo evaluar_proyecto.
        Route::get('/proyectos', [ProyectoController::class, 'index'])
            ->middleware('can:evaluar_proyecto')->name('proyectos.index');
        Route::get('/proyectos/create', [ProyectoController::class, 'create'])
            ->middleware('can:evaluar_proyecto')->name('proyectos.create');
        Route::post('/proyectos', [ProyectoController::class, 'store'])
            ->middleware('can:evaluar_proyecto')->name('proyectos.store');
        Route::get('/proyectos/{proyecto}', [ProyectoController::class, 'show'])
            ->middleware('can:evaluar_proyecto')->name('proyectos.show');
        Route::get('/proyectos/{proyecto}/edit', [ProyectoController::class, 'edit'])
            ->middleware('can:evaluar_proyecto')->name('proyectos.edit');
        Route::put('/proyectos/{proyecto}', [ProyectoController::class, 'update'])
            ->middleware('can:evaluar_proyecto')->name('proyectos.update');

        // AFI — Niveles (CRUD). Toda la gestión bajo gestionar_niveles.
        Route::get('/niveles', [NivelController::class, 'index'])
            ->middleware('can:gestionar_niveles')->name('niveles.index');
        Route::get('/niveles/create', [NivelController::class, 'create'])
            ->middleware('can:gestionar_niveles')->name('niveles.create');
        Route::post('/niveles', [NivelController::class, 'store'])
            ->middleware('can:gestionar_niveles')->name('niveles.store');
        Route::get('/niveles/{nivel}/edit', [NivelController::class, 'edit'])
            ->middleware('can:gestionar_niveles')->name('niveles.edit');
        Route::put('/niveles/{nivel}', [NivelController::class, 'update'])
            ->middleware('can:gestionar_niveles')->name('niveles.update');
        Route::delete('/niveles/{nivel}', [NivelController::class, 'destroy'])
            ->middleware('can:gestionar_niveles')->name('niveles.destroy');

        // AFI — Módulos (CRUD). Toda la gestión bajo gestionar_modulos.
        Route::get('/modulos', [ModuloController::class, 'index'])
            ->middleware('can:gestionar_modulos')->name('modulos.index');
        Route::get('/modulos/create', [ModuloController::class, 'create'])
            ->middleware('can:gestionar_modulos')->name('modulos.create');
        Route::post('/modulos', [ModuloController::class, 'store'])
            ->middleware('can:gestionar_modulos')->name('modulos.store');
        Route::get('/modulos/{modulo}/edit', [ModuloController::class, 'edit'])
            ->middleware('can:gestionar_modulos')->name('modulos.edit');
        Route::put('/modulos/{modulo}', [ModuloController::class, 'update'])
            ->middleware('can:gestionar_modulos')->name('modulos.update');
        Route::delete('/modulos/{modulo}', [ModuloController::class, 'destroy'])
            ->middleware('can:gestionar_modulos')->name('modulos.destroy');

        // AFI — Cursos (CRUD). Toda la gestión bajo gestionar_cursos.
        Route::get('/cursos', [CursoController::class, 'index'])
            ->middleware('can:gestionar_cursos')->name('cursos.index');
        Route::get('/cursos/create', [CursoController::class, 'create'])
            ->middleware('can:gestionar_cursos')->name('cursos.create');
        Route::post('/cursos', [CursoController::class, 'store'])
            ->middleware('can:gestionar_cursos')->name('cursos.store');
        Route::get('/cursos/{curso}', [CursoController::class, 'show'])
            ->middleware('can:gestionar_cursos')->name('cursos.show');
        Route::get('/cursos/{curso}/edit', [CursoController::class, 'edit'])
            ->middleware('can:gestionar_cursos')->name('cursos.edit');
        Route::put('/cursos/{curso}', [CursoController::class, 'update'])
            ->middleware('can:gestionar_cursos')->name('cursos.update');
        Route::delete('/cursos/{curso}', [CursoController::class, 'destroy'])
            ->middleware('can:gestionar_cursos')->name('cursos.destroy');

        // AFI — Ediciones anidadas bajo Cursos.
        Route::get('/cursos/{curso}/ediciones/create', [CursoEdicionController::class, 'create'])
            ->middleware('can:gestionar_cursos')->name('cursos.ediciones.create');
        Route::post('/cursos/{curso}/ediciones', [CursoEdicionController::class, 'store'])
            ->middleware('can:gestionar_cursos')->name('cursos.ediciones.store');
        Route::get('/cursos/{curso}/ediciones/{edicion}/edit', [CursoEdicionController::class, 'edit'])
            ->middleware('can:gestionar_cursos')->name('cursos.ediciones.edit');
        Route::put('/cursos/{curso}/ediciones/{edicion}', [CursoEdicionController::class, 'update'])
            ->middleware('can:gestionar_cursos')->name('cursos.ediciones.update');
        Route::delete('/cursos/{curso}/ediciones/{edicion}', [CursoEdicionController::class, 'destroy'])
            ->middleware('can:gestionar_cursos')->name('cursos.ediciones.destroy');

        // AFI — Inscripción en ediciones (pivot curso_edicion_estudiante).
        Route::post('/cursos/{curso}/ediciones/{edicion}/enroll', [CursoEdicionEstudianteController::class, 'enroll'])
            ->middleware('can:gestionar_cursos')->name('cursos.ediciones.enroll');
        Route::delete('/cursos/{curso}/ediciones/{edicion}/estudiantes/{persona}', [CursoEdicionEstudianteController::class, 'unenroll'])
            ->middleware('can:gestionar_cursos')->name('cursos.ediciones.unenroll');
    });
});
