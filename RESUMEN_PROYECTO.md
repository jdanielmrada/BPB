# Resumen del Proyecto y Estado de Implementación - BPB Gestor

Este documento contiene un registro consolidado de los requerimientos, cambios arquitectónicos y refinamientos realizados en el módulo de gestión de personas y control de accesos de **BPB Gestor**. Sirve como punto de partida para que cualquier desarrollador o asistente de IA retome el trabajo sin pérdida de contexto.

---

## 1. Módulo de Cargos Eclesiásticos y Accesos de Usuario

Se diseñó e implementó un flujo desacoplado para manejar la asignación de cargos eclesiásticos (`Pastor`, `Líder`, `Estudiante`, etc.) y el otorgamiento de cuentas de acceso al sistema para los congregantes.

### Requerimientos Clave Implementados:
* **Independencia de Roles y Cuentas**: Un congregante puede tener un cargo eclesiástico asignado en su ficha sin necesidad de poseer una cuenta de usuario activa. El administrador es el único facultado para asignarle una cuenta (`User`).
* **Restricción de Acceso**: Un congregante solo puede tener una cuenta de acceso si posee un cargo eclesiástico asignado diferente de "Ninguno".
* **Sincronización Spatie**: Si un congregante tiene cuenta y se le actualiza el cargo, se actualizan en cascada sus roles de Spatie correspondientes en la tabla `users` y `model_has_roles`.
* **Mentores Dinámicos**: Los mentores seleccionables en los formularios se cargan dinámicamente consultando la tabla pivot `cargos_mentores`. Pastores y Líderes son mentores por defecto, pero el listado es completamente flexible basándose en base de datos.
* **Integridad de Datos en Deshabilitación**: En lugar de eliminar físicamente la cuenta (`User::delete`), lo cual rompería llaves foráneas de auditoría, matrículas o proyectos, el acceso se deshabilita alternando la bandera `activo` a `false`.
* **Creación Rápida con Clave Temporal**: Al crear una cuenta de acceso no se pide contraseña. El sistema asigna por defecto `'12345678'` y activa la bandera `debe_cambiar_password`.
* **Cambio Obligatorio de Contraseña**: Al iniciar sesión por primera vez, un middleware intercepta al usuario y lo obliga a redefinir su clave en una pantalla dedicada, impidiendo su navegación por el gestor hasta cumplir este paso.

---

## 2. Cambios en la Base de Datos (Migraciones)

1. **Adición de Cargo** (`2026_07_08_000000_add_cargo_to_personas_table.php`):
   * Añade el campo `cargo` nullable a la tabla `personas` para almacenar el cargo eclesiástico.
2. **Configuración de Mentores** (`2026_07_08_000100_create_cargos_mentores_table.php`):
   * Crea la tabla `cargos_mentores` (columna `cargo`) e inyecta los valores iniciales `'Pastor'` y `'Líder'`.
3. **Estado de Usuario Activo** (`2026_07_08_000200_add_activo_to_users_table.php`):
   * Añade la columna `activo` (booleano, por defecto `true`) a la tabla `users` para habilitar/deshabilitar el inicio de sesión.
4. **Cambio Forzado de Password** (`2026_07_08_000300_add_debe_cambiar_password_to_users_table.php`):
   * Añade la columna `debe_cambiar_password` (booleano, por defecto `true`) a la tabla `users`. Excluye automáticamente al correo administrador del sistema (`admin@bpb.com`) para evitar bloqueos iniciales.

---

## 3. Estructura de Código y Backend

* **`App\Models\User.php`**:
  * Se añadieron `activo` y `debe_cambiar_password` a la propiedad `$fillable` (resolviendo el bug de descarte silencioso en Laravel).
  * Se configuraron los casts explícitos a `'boolean'` para que el frontend React reciba valores booleanos reales.
* **`App\Http\Controllers\Gestor\UsuarioGestorController.php`**:
  * `updateCargo`: Actualiza el cargo en la ficha personal y sincroniza el rol en Spatie.
  * `storeUser`: Crea el acceso de usuario con la contraseña `'12345678'`, heredando el cargo como rol e indicando `debe_cambiar_password => true`.
  * `updateUser`: Permite modificar el email y la contraseña de forma independiente.
  * `toggleAccess`: Invierte la bandera `activo` del usuario en lugar de eliminarlo físicamente.
* **`App\Http\Middleware\ForcePasswordChange.php`**:
  * Middleware global que redirige a los usuarios que tengan activa la bandera `debe_cambiar_password` a la pantalla de cambio obligatorio.
* **`App\Http\Controllers\Auth\PasswordForceChangeController.php`**:
  * Sirve el formulario de cambio obligatorio y procesa la actualización segura de la contraseña (validando mínimo 8 caracteres y bloqueando la clave por defecto).
* **`App\Http\Controllers\Auth\LoginController.php`**:
  * Evalúa el estado del usuario. Si `activo` es `false`, detiene el inicio de sesión informando que la cuenta ha sido deshabilitada por el administrador.
* **`routes/web.php`**:
  * Registra las rutas seguras del gestor para cargos, usuarios, toggle y cambio obligatorio de contraseñas.
* **`bootstrap/app.php`**:
  * Registra el middleware `ForcePasswordChange` al final de la pila `web`.

---

## 4. Interfaz de Usuario y Flujo Visual (React / JSX)

Todo el control de accesos se gestiona en la vista principal de la congregación:
* **`resources/js/pages/Gestor/Personas/Index.tsx`**:
  * **Insignia al lado del nombre**: Muestra el cargo en color púrpura y el estatus de la cuenta:
    * `Acceso` (verde) si está habilitado.
    * `Bloqueado` (rojo) si está deshabilitado.
  * **Alternancia Dinámica de Iconos**:
    * Usuario Activo -> Icono **Candado** (`Lock`) en ámbar/dorado (para deshabilitar).
    * Usuario Bloqueado -> Icono **Llave** (`Key`) en rojo (para habilitar).
    * Sin Acceso -> Icono **Llave** (`Key`) en verde (para crear acceso).
  * **Toggle en un Clic**: Al pulsar sobre el candado/llave de un usuario con cuenta, se dispara inmediatamente una alerta de confirmación estilizada en React.
  * **Alerta Visual Premium**: Un modal integrado con animaciones, descripciones explicativas y un botón principal de color temático (naranja para deshabilitar, verde para habilitar) que invierte el estado en un clic.
  * **Neutralización de Autocompletado**: El formulario de edición de credenciales incluye inputs ficticios ocultos y atributos `autoComplete="new-password"` para anular las sugerencias automáticas de contraseñas del navegador del administrador.

* **`resources/js/pages/Auth/ForceChangePassword.tsx`**:
  * Pantalla de cambio obligatorio de contraseña construida sobre la base estética premium del login original, con soporte de ocultar/mostrar claves y despliegue de validaciones de Inertia.

---

## 5. Seeders de Prueba
* **`DemoDataSeeder.php`**: Crea perfiles de congregantes con cargos preestablecidos (Manuel y Patricia como `Pastor`, Laura y Juan como `Líder`, Sofía como `Estudiante`) para facilitar las pruebas inmediatas.
* **`AdminUserSeeder.php`**: Asigna el cargo de `Super Admin` al usuario administrador de desarrollo.

---

## 6. Estado Actual de Desarrollo
* **Estado**: **COMPLETADO / 100% OPERATIVO**.
* **Pruebas Locales**: Base de datos recreada y sembrada exitosamente:
  ```bash
  php artisan migrate:fresh --seed
  ```
* **Compilación**: Assets de producción construidos de forma exitosa usando Vite:
  ```bash
  pnpm run build
  ```
