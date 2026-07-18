# Hoja de Ruta de Próximas Tareas - BPB Gestor

Este documento registra los siguientes pasos de desarrollo y refinamientos identificados para **BPB Gestor**. Sirve como guía y plan de trabajo para las siguientes fases del proyecto.

---

## Fase 1: Separación de Cargos y Roles de Sistema (Fase Actual)
* **Objetivo**: Desvincular el cargo eclesiástico de la persona (Pastor, Líder, Estudiante) del rol de sistema Spatie, permitiendo que la cuenta de usuario tenga roles asignados de forma dinámica e independiente.
* **Tareas**:
  * [ ] Remover la sincronización automática en cascada en `UsuarioGestorController.php` al actualizar el cargo o al crear el usuario.
  * [ ] Permitir crear un acceso de usuario para una persona sin requerir de forma obligatoria que tenga un cargo eclesiástico.
  * [ ] Agregar un selector dinámico (checkboxes / dropdown) en el modal de **Gestionar Acceso** de la vista `Index.tsx` para asignar uno o múltiples roles Spatie disponibles.
  * [ ] Modificar las peticiones de creación (`storeUser`) y edición (`updateUser`) para validar y sincronizar la lista de roles recibida.
  * [ ] Mostrar de forma clara los roles de sistema asignados al usuario en el panel colapsable del directorio de personas.

---

## Fase 2: Módulo de Gestión de Roles y Permisos (Spatie Dinámico)
* **Objetivo**: Desarrollar la interfaz administrativa para administrar roles de forma dinámica en la base de datos (crear, editar y eliminar roles) y configurar qué permisos tiene habilitados cada uno.
* **Tareas**:
  * [ ] Diseñar el controlador de roles (`RoleController.php`) para listar, guardar, actualizar y eliminar roles de Spatie.
  * [ ] Crear las vistas de React/Inertia para listar los roles, crear un nuevo rol y una matriz/lista para marcar o desmarcar permisos asociados a cada rol.
  * [ ] Integrar el enlace correspondiente en el menú lateral de `GestorLayout.tsx`.
  * [ ] Asegurar que el middleware de Spatie valide dinámicamente los accesos en los controladores de la aplicación gestora.

---

## Fase 3: Módulo de Gestión de Familias (Núcleos Familiares)
* **Objetivo**: Habilitar el control completo de relaciones familiares sobre las tablas existentes `familias` y `familia_persona`.
* **Tareas**:
  * [ ] Diseñar el controlador de familias (`FamiliaController.php`) para el registro de grupos familiares.
  * [ ] Desarrollar una interfaz para crear núcleos familiares (ej. "Familia Pérez Gómez").
  * [ ] Implementar un buscador o selector para añadir miembros de la congregación a una familia específica asignándoles un rol familiar predefinido (`padre`, `madre`, `hijo`, `conyuge`, `tutor`, `otro`).
  * [ ] Diseñar una vista detallada para visualizar e imprimir la ficha de la familia y sus integrantes.

---

## Fase 4: Módulo de Academia AFI (Inscripción, Cohortes y Proyectos)
* **Objetivo**: Pasar la administración de la academia de clases (Afírmate, Fórmate, Intégrate) de lo estático a una gestión activa por cohortes y calificaciones.
* **Tareas**:
  * [ ] Crear la interfaz para gestionar las Cohortes AFI (dar de alta una cohorte asignándole el nivel correspondiente, fecha de inicio y estado de activa/inactiva).
  * [ ] Implementar la sección de inscripción de estudiantes (`AfiStudent`) vinculándolos con la cohorte correspondiente y asignándoles un mentor dinámicamente.
  * [ ] Desarrollar la pantalla para evaluar los proyectos AFI de los estudiantes con subida de archivo/URL y calificación numérica.

---

## Fase 5: Módulo de Ministerios
* **Objetivo**: Administrar las áreas de servicio de la iglesia, sus integrantes y sus responsables.
* **Tareas**:
  * [ ] Desarrollar el CRUD de ministerios (`MinisterioController.php`).
  * [ ] Crear la interfaz para listar y editar ministerios, permitiendo asignar un `lider_id` (Líder/Pastor a cargo) dinámicamente.
  * [ ] Implementar la lista de servidores asociados a cada ministerio.
