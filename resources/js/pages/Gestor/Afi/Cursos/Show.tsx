import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft,
    Edit,
    Trash2,
    BookOpen,
    Users,
    Calendar,
    Clock,
    Hash,
    Plus,
    MapPin,
    User,
} from 'lucide-react';

interface Edicion {
    id: number;
    fecha_inicio: string;
    fecha_fin: string | null;
    ubicacion: string | null;
    estado: string;
    capacidad_maxima: number | null;
    estudiantes_count: number;
    profesor?: { id: number; nombres: string; apellidos: string } | null;
}

interface CursoShow {
    id: number;
    name_es: string;
    name_en: string;
    summary_es: string | null;
    summary_en: string | null;
    order: number;
    duration_hours: number | null;
    afi_level_id: number | null;
    level?: { id: number; name_es: string; name_en: string } | null;
    profesor?: { id: number; nombres: string; apellidos: string } | null;
    ediciones: Edicion[];
}

export default function Show({ curso }: { curso: CursoShow }) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canManage = permissions.includes('gestionar_cursos');

    const handleDeleteEdicion = (edicionId: number, fechaInicio: string) => {
        if (
            confirm(
                `¿Estás seguro de que deseas eliminar la edición con inicio ${fechaInicio}?`
            )
        ) {
            router.delete(
                route('gestor.cursos.ediciones.destroy', { curso: curso.id, edicion: edicionId })
            );
        }
    };

    const handleDeleteCurso = () => {
        if (confirm(`¿Estás seguro de que deseas eliminar el curso "${curso.name_es}"?`)) {
            router.delete(route('gestor.cursos.destroy', curso.id));
        }
    };

    const estadoBadge = (estado: string) => {
        const normalized = (estado || '').toLowerCase();
        const isActive = normalized === 'activo' || normalized === 'en_curso' || normalized === 'en curso';
        return (
            <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                    isActive ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'
                }`}
            >
                {estado || '—'}
            </span>
        );
    };

    return (
        <GestorLayout>
            <Head title={`${curso.name_es} - Gestor BPB`} />

            <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.cursos.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 flex-wrap">
                            <BookOpen className="h-6 w-6 text-blue-600" />
                            {curso.name_es}
                            {curso.level ? (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                                    {curso.level.name_es}
                                </span>
                            ) : (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">
                                    Sin nivel
                                </span>
                            )}
                        </h1>
                        <p className="text-sm text-gray-500">
                            {curso.ediciones?.length || 0} edición
                            {(curso.ediciones?.length || 0) === 1 ? '' : 'es'} registrada
                            {(curso.ediciones?.length || 0) === 1 ? '' : 's'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {canManage && (
                            <Link href={route('gestor.cursos.edit', curso.id)}>
                                <Button variant="outline" className="flex items-center gap-2">
                                    <Edit className="h-4 w-4" />
                                    <span className="hidden sm:inline">Editar</span>
                                </Button>
                            </Link>
                        )}
                        {canManage && (
                            <Button
                                variant="outline"
                                onClick={handleDeleteCurso}
                                className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span className="hidden sm:inline">Eliminar</span>
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <BookOpen className="h-3.5 w-3.5" />
                            Nombre (EN)
                        </div>
                        <p className="text-base font-semibold text-gray-900">
                            {curso.name_en}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <Hash className="h-3.5 w-3.5" />
                            Orden
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                            {curso.order}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <Clock className="h-3.5 w-3.5" />
                            Duración
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                            {curso.duration_hours != null ? `${curso.duration_hours} hrs` : '—'}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <Users className="h-3.5 w-3.5" />
                            Ediciones
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                            {curso.ediciones?.length || 0}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <User className="h-3.5 w-3.5" />
                            Profesor
                        </div>
                        <p className="text-base font-semibold text-gray-900">
                            {curso.profesor
                                ? `${curso.profesor.nombres} ${curso.profesor.apellidos}`
                                : '—'}
                        </p>
                    </div>
                </div>

                {curso.summary_es && (
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm mb-6">
                        <h3 className="text-sm font-semibold text-gray-900 mb-2">Resumen (ES)</h3>
                        <p className="text-sm text-gray-700 whitespace-pre-line">
                            {curso.summary_es}
                        </p>
                    </div>
                )}

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
                        <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-blue-500" />
                            Ediciones
                        </h3>
                        {canManage && (
                            <Link href={route('gestor.cursos.ediciones.create', curso.id)}>
                                <Button className="flex items-center gap-2 h-9">
                                    <Plus className="h-4 w-4" />
                                    <span className="hidden sm:inline">Nueva Edición</span>
                                </Button>
                            </Link>
                        )}
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Fecha inicio</th>
                                    <th className="px-6 py-3 font-medium">Fecha fin</th>
                                    <th className="px-6 py-3 font-medium">Profesor</th>
                                    <th className="px-6 py-3 font-medium">Ubicación</th>
                                    <th className="px-6 py-3 font-medium text-center">Estado</th>
                                    <th className="px-6 py-3 font-medium text-center">Estudiantes</th>
                                    <th className="px-6 py-3 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {curso.ediciones && curso.ediciones.length > 0 ? (
                                    curso.ediciones.map((e) => (
                                        <tr key={e.id} className="border-b hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {e.fecha_inicio}
                                            </td>
                                            <td className="px-6 py-4">
                                                {e.fecha_fin ?? (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                {e.profesor
                                                    ? `${e.profesor.nombres} ${e.profesor.apellidos}`
                                                    : <span className="text-gray-400 italic">Sin asignar</span>}
                                            </td>
                                            <td className="px-6 py-4">
                                                {e.ubicacion ? (
                                                    <span className="inline-flex items-center gap-1 text-gray-700">
                                                        <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                                        {e.ubicacion}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {estadoBadge(e.estado)}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                        e.estudiantes_count > 0
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-gray-100 text-gray-500'
                                                    }`}
                                                >
                                                    {e.estudiantes_count}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-1.5">
                                                    {canManage && (
                                                        <Link
                                                            href={route('gestor.cursos.ediciones.edit', {
                                                                curso: curso.id,
                                                                edicion: e.id,
                                                            })}
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                title="Editar edición"
                                                                className="h-8 w-8 text-blue-600 hover:text-blue-800"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                    )}
                                                    {canManage && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                handleDeleteEdicion(
                                                                    e.id,
                                                                    e.fecha_inicio
                                                                )
                                                            }
                                                            title="Eliminar edición"
                                                            className="h-8 w-8 text-red-600 hover:text-red-800"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-6 py-8 text-center text-gray-400 italic"
                                        >
                                            Este curso aún no tiene ediciones registradas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </GestorLayout>
    );
}
