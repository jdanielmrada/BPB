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
} from 'lucide-react';

interface EstudianteRow {
    id: number;
    persona: { id: number; nombres: string; apellidos: string };
    mentor: { id: number; nombres: string; apellidos: string } | null;
}

interface CohorteShow {
    id: number;
    nombre: string;
    fecha_inicio: string;
    activa: boolean;
    seccion: string | null;
    level?: { id: number; name_es: string };
    profesor?: { id: number; nombres: string; apellidos: string } | null;
    estudiantes: EstudianteRow[];
}

export default function Show({ cohorte }: { cohorte: CohorteShow }) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canEdit = permissions.includes('inscribir_estudiante');
    const canDelete = permissions.includes('inscribir_estudiante');

    const handleDelete = () => {
        if (confirm(`¿Estás seguro de que deseas eliminar la cohorte "${cohorte.nombre}"?`)) {
            router.delete(route('gestor.cohortes.destroy', cohorte.id));
        }
    };

    return (
        <GestorLayout>
            <Head title={`${cohorte.nombre} - Gestor BPB`} />

            <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.cohortes.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900">{cohorte.nombre}</h1>
                        <p className="text-sm text-gray-500">
                            {cohorte.estudiantes?.length || 0} estudiante
                            {(cohorte.estudiantes?.length || 0) === 1 ? '' : 's'} inscrito
                            {(cohorte.estudiantes?.length || 0) === 1 ? '' : 's'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {canEdit && (
                            <Link href={route('gestor.cohortes.edit', cohorte.id)}>
                                <Button variant="outline" className="flex items-center gap-2">
                                    <Edit className="h-4 w-4" />
                                    <span className="hidden sm:inline">Editar</span>
                                </Button>
                            </Link>
                        )}
                        {canDelete && (
                            <Button
                                variant="outline"
                                onClick={handleDelete}
                                className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span className="hidden sm:inline">Eliminar</span>
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <BookOpen className="h-3.5 w-3.5" />
                            Nivel
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                            {cohorte.level?.name_es ?? '—'}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <Users className="h-3.5 w-3.5" />
                            Profesor
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                            {cohorte.profesor
                                ? `${cohorte.profesor.nombres} ${cohorte.profesor.apellidos}`
                                : <span className="text-base font-normal text-gray-400 italic">Sin asignar</span>}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <Calendar className="h-3.5 w-3.5" />
                            Fecha de inicio
                        </div>
                        <p className="text-lg font-semibold text-gray-900">{cohorte.fecha_inicio}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 text-xs font-medium uppercase">
                            <Users className="h-3.5 w-3.5" />
                            Estado / Sección
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                    cohorte.activa
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-slate-100 text-slate-600'
                                }`}
                            >
                                {cohorte.activa ? 'Activa' : 'Inactiva'}
                            </span>
                            {cohorte.seccion && (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                                    {cohorte.seccion}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b bg-gray-50">
                        <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            Estudiantes inscritos
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Persona</th>
                                    <th className="px-6 py-3 font-medium">Mentor</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cohorte.estudiantes && cohorte.estudiantes.length > 0 ? (
                                    cohorte.estudiantes.map((e) => (
                                        <tr key={e.id} className="border-b hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {e.persona.nombres} {e.persona.apellidos}
                                            </td>
                                            <td className="px-6 py-4">
                                                {e.mentor
                                                    ? `${e.mentor.nombres} ${e.mentor.apellidos}`
                                                    : '—'}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={2}
                                            className="px-6 py-8 text-center text-gray-400 italic"
                                        >
                                            Esta cohorte aún no tiene estudiantes inscritos.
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
