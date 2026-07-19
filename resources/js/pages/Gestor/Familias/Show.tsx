import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Users,
    Home,
    Phone,
    FileText,
    User,
} from 'lucide-react';

interface Miembro {
    id: number;
    nombres: string;
    apellidos: string;
    pivot: { rol: string };
}

interface FamiliaShow {
    id: number;
    nombre: string;
    direccion: string | null;
    telefono: string | null;
    notas: string | null;
    personas: Miembro[];
}

const ROLE_COLORS: Record<string, string> = {
    padre: 'bg-blue-100 text-blue-800 border-blue-200',
    madre: 'bg-pink-100 text-pink-800 border-pink-200',
    hijo: 'bg-green-100 text-green-800 border-green-200',
    conyuge: 'bg-purple-100 text-purple-800 border-purple-200',
    tutor: 'bg-amber-100 text-amber-800 border-amber-200',
    otro: 'bg-slate-100 text-slate-800 border-slate-200',
};

const ROLE_LABELS: Record<string, string> = {
    padre: 'Padre',
    madre: 'Madre',
    hijo: 'Hijo/a',
    conyuge: 'Cónyuge',
    tutor: 'Tutor',
    otro: 'Otro',
};

export default function Show({ familia }: { familia: FamiliaShow }) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canEdit = permissions.includes('editar_familias');
    const canDelete = permissions.includes('eliminar_familias');

    const handleDelete = () => {
        if (
            confirm(
                `¿Estás seguro de que deseas eliminar la familia "${familia.nombre}"? Las personas NO se eliminarán, solo se desvincularán.`
            )
        ) {
            router.delete(route('gestor.familias.destroy', familia.id));
        }
    };

    return (
        <GestorLayout>
            <Head title={`${familia.nombre} - Gestor BPB`} />

            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.familias.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900">{familia.nombre}</h1>
                        <p className="text-sm text-gray-500">
                            {familia.personas?.length || 0} miembro
                            {(familia.personas?.length || 0) === 1 ? '' : 's'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {canEdit && (
                            <Link href={route('gestor.familias.edit', familia.id)}>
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

                {/* Card: nombre */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center">
                            <Users className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                {familia.nombre}
                            </h2>
                            <p className="text-sm text-gray-500">
                                Núcleo familiar registrado
                            </p>
                        </div>
                    </div>
                </div>

                {/* Miembros table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b bg-gray-50">
                        <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <User className="h-4 w-4 text-blue-500" />
                            Miembros de la familia
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Nombre completo</th>
                                    <th className="px-6 py-3 font-medium">Rol</th>
                                </tr>
                            </thead>
                            <tbody>
                                {familia.personas && familia.personas.length > 0 ? (
                                    familia.personas.map((m) => {
                                        const color = ROLE_COLORS[m.pivot.rol] || 'bg-slate-100 text-slate-800 border-slate-200';
                                        return (
                                            <tr key={m.id} className="border-b hover:bg-gray-50">
                                                <td className="px-6 py-4 font-medium text-gray-900">
                                                    {m.nombres} {m.apellidos}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${color}`}
                                                    >
                                                        {ROLE_LABELS[m.pivot.rol] || m.pivot.rol}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={2} className="px-6 py-8 text-center text-gray-400 italic">
                                            Esta familia aún no tiene miembros asignados.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Contact info: dirección / teléfono / notas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <Home className="h-4 w-4 text-blue-500" />
                            <h4 className="text-sm font-semibold text-gray-700">Dirección</h4>
                        </div>
                        <p className="text-sm text-gray-600">
                            {familia.direccion || <span className="italic text-gray-400">No registrada</span>}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <Phone className="h-4 w-4 text-blue-500" />
                            <h4 className="text-sm font-semibold text-gray-700">Teléfono de contacto</h4>
                        </div>
                        <p className="text-sm text-gray-600">
                            {familia.telefono || <span className="italic text-gray-400">No registrado</span>}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <FileText className="h-4 w-4 text-blue-500" />
                            <h4 className="text-sm font-semibold text-gray-700">Notas</h4>
                        </div>
                        <p className="text-sm text-gray-600 whitespace-pre-line">
                            {familia.notas || <span className="italic text-gray-400">Sin notas</span>}
                        </p>
                    </div>
                </div>
            </div>
        </GestorLayout>
    );
}
