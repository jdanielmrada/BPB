import React from 'react';
import { Head } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import {
    BookOpen, Users, Church, GraduationCap, Calendar,
    Shield, Settings, UserCheck, LayoutDashboard, Briefcase
} from 'lucide-react';

const sections = [
    {
        icon: LayoutDashboard,
        title: 'Dashboard',
        color: 'text-blue-600',
        items: [
            'Vista general con 4 tarjetas de estadísticas en tiempo real.',
            'Cada tarjeta es cliqueable: abre un modal con el detalle de los registros.',
            'Gráfica comparativa mes actual vs mes anterior con porcentajes de cambio (▲ verde = crecimiento, ▼ rojo = descenso).',
        ],
    },
    {
        icon: UserCheck,
        title: 'Discipulado',
        color: 'text-indigo-600',
        items: [
            'Panel de asignación pastoral con estadísticas de tutores y personas asignadas.',
            'Permite asignar tutores a personas de la congregación (individual o por lote).',
            'Historial completo de cambios de tutor con fechas y motivos.',
            'En el directorio de Personas, el panel Discipulado muestra el tutor actual o el último que tuvo (tachado en gris).',
            'El panel Mentoría muestra cuántas personas tiene a cargo cada persona.',
        ],
    },
    {
        icon: Users,
        title: 'Personas (Directorio)',
        color: 'text-blue-600',
        items: [
            'Directorio completo de la congregación con búsqueda y filtros.',
            'Al expandir una persona se muestran 5 paneles informativos: Profesor, AFI, Ministerios, Mentoría y Discipulado.',
            'Cada panel tiene un botón "Ver más" que abre un modal con tabla completa, búsqueda, filtro Activo/Histórico y paginación.',
            'Registro de personas con datos generales, espirituales, cargo eclesiástico y acceso al sistema.',
            'Los cargos eclesiásticos son dinámicos y se gestionan desde Configuración del Sitio.',
        ],
    },
    {
        icon: GraduationCap,
        title: 'Academia AFI (Escuela de Formación)',
        color: 'text-emerald-600',
        items: [
            'Niveles (Afírmate, Fórmate, Intégrate): cada nivel tiene cohortes, módulos y cursos.',
            'Cohortes: grupos de estudiantes con profesor asignado y sección.',
            'Estudiantes: inscripción con asignación automática de mentor (hereda el profesor de la cohorte).',
            'Módulos: asignaturas dentro de cada nivel. Tienen profesor asignado (gestionable).',
            'Cursos: capacitaciones especiales. Tienen profesor asignado y ediciones con fechas.',
            'Proyectos: evaluaciones de estudiantes con calificación, estado y retroalimentación.',
            'Pestaña Profesores: vista consolidada de todos los profesores AFI con sus asignaciones (cohortes, módulos, cursos, ediciones).',
            'Cargos habilitados para enseñar: desde la página Profesores se activan/desactivan los cargos que pueden ser profesores.',
            'En el sitio público, los botones de inscripción abren un modal de WhatsApp con el contexto del nivel/curso.',
        ],
    },
    {
        icon: Church,
        title: 'Ministerios',
        color: 'text-purple-600',
        items: [
            'CRUD completo de ministerios con nombre, descripción y miembros.',
            'Cada ministerio debe tener al menos un Administrador. Los demás son Miembros.',
            'El administrador se asigna automáticamente como líder del ministerio.',
            'Historial de membresía: cuando una persona sale de un ministerio, se registra la fecha de salida (leaved_at).',
            'Una persona puede estar en varios ministerios simultáneamente con diferentes roles.',
        ],
    },
    {
        icon: Calendar,
        title: 'Eventos',
        color: 'text-amber-600',
        items: [
            'CRUD de eventos con nombre bilingüe, categoría, fechas, ubicación, imagen y agenda.',
            'Soft-delete: los eventos cancelados se ocultan del sitio público pero permanecen en el admin.',
            'Filtro por estado: Próximos, En curso, Pasados, Cancelados.',
            'Vista de Planificación Semanal ("Ver Horario"): grilla de lunes a domingo con eventos del mes.',
            'En el directorio de Personas, el panel Profesor muestra las cohortes donde la persona enseñó.',
        ],
    },
    {
        icon: Shield,
        title: 'Roles y Permisos',
        color: 'text-red-600',
        items: [
            '31 permisos granulares organizados en 8 categorías: Personas, Familias, Ministerios, AFI, Eventos, Cursos, Discipulado y Sistema.',
            'Cada rol puede tener cualquier combinación de permisos.',
            'Los permisos controlan qué menús, páginas y acciones están disponibles para cada usuario.',
            'El superadmin (admin@bpb.com) tiene acceso total mediante Gate::before.',
        ],
    },
    {
        icon: Settings,
        title: 'Configuración del Sitio',
        color: 'text-gray-600',
        items: [
            'Información de la iglesia: nombre, dirección, teléfono, email, WhatsApp.',
            'Redes sociales: Instagram, Facebook, YouTube, TikTok, WhatsApp (5 enlaces configurables).',
            'Horarios de servicio: domingo, miércoles, viernes.',
            'Mapa: pegá el código iframe de Google Maps (el sistema extrae la URL automáticamente).',
            'Video de Enseñanza: URL de YouTube para la sección de inicio.',
            'Oración del Inicio: texto dinámico con referencia bíblica.',
            'Imágenes de Pastores: upload de 2 imágenes JPEG 719×1280px para la página Nuestros Pastores.',
            'Imágenes del Carrusel: upload de 3 imágenes JPG 3840×2160px para el carrusel del Inicio.',
            'Asuntos de Contacto: lista dinámica de opciones para el modal de WhatsApp.',
            'Cargos Eclesiásticos: lista de cargos disponibles para asignar a personas (un cargo por línea).',
        ],
    },
    {
        icon: Briefcase,
        title: 'Flujo de trabajo recomendado',
        color: 'text-teal-600',
        items: [
            '1. Configurar la información de la iglesia en Configuración del Sitio.',
            '2. Crear cargos eclesiásticos y asignarlos a personas.',
            '3. Dar de alta a las personas en el Directorio con sus datos completos.',
            '4. Crear ministerios y asignar administradores y miembros.',
            '5. Configurar los niveles AFI, crear cohortes e inscribir estudiantes.',
            '6. Crear roles con los permisos necesarios y asignarlos a usuarios.',
            '7. Gestionar eventos y mantener actualizado el calendario.',
            '8. Revisar el Dashboard periódicamente para monitorear el crecimiento.',
        ],
    },
];

export default function Manual() {
    return (
        <GestorLayout>
            <Head title="Manual del Sistema - Gestor BPB" />

            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <BookOpen className="h-8 w-8 text-blue-600" />
                        Manual del Sistema
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Documentación completa de todas las funciones del Gestor BPB.
                        Solo visible para administradores y superadmin.
                    </p>
                </div>

                <div className="space-y-6">
                    {sections.map((section) => (
                        <div key={section.title} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
                                <section.icon className={`h-5 w-5 ${section.color}`} />
                                <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
                            </div>
                            <div className="px-6 py-4">
                                <ul className="space-y-2">
                                    {section.items.map((item, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                            <span className="text-blue-400 mt-1 shrink-0">•</span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-100 text-sm text-blue-800">
                    <p className="font-semibold mb-1">💡 ¿Necesitás ayuda?</p>
                    <p>
                        Este manual cubre todas las funciones del sistema. Si algo no está documentado aquí,
                        consultá con el administrador del sistema o revisá las configuraciones disponibles.
                    </p>
                </div>
            </div>
        </GestorLayout>
    );
}
