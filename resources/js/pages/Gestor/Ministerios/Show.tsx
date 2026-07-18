import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Church,
    User,
    Users,
    Crown,
} from 'lucide-react';
import { ROL_LABELS } from './Partials/ServidorSelector';

interface Servidor {
    id: number;
    nombres: string;
    apellidos: string;
    pivot: { rol: string };
}

interface MinisterioShow {
    id: number;
    nombre: string;
    descripcion: string | null;
    lider: { id: number; nombres: string; apellidos: string } | null;
    servidores: Servidor[];
}

const ROL_COLORS: Record<string, string> = {
    servidor: 'bg-blue-100 text-blue-800 border-blue-200',
    coordinador: 'bg-purple-100 text-purple-800 border-purple-200',
    colaborador: 'bg-green-100 text-green-800 border-green-200',
    lider: 'bg-amber-100 text-amber-800 border-amber-200',
    otro: 'bg-slate-100 text-slate-800 border-slate-200',
};

export default function Show({ ministerio }: { ministerio: MinisterioShow }) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canEdit = permissions.includes('editar_ministerios');
    const canDelete = permissions.includes('eliminar_ministerios');

    const handleDelete = () => {
        if (
            confirm(
                `¿Estás seguro de que deseas eliminar el ministerio "${ministerio.nombre}"? Las personas NO se eliminarán, solo se desvincularán.`
            )
        ) {
            router.delete(route('gestor.ministerios.destroy', ministerio.id));
        }
    };

    const servidorCount = ministerio.servidores?.length || 0;

    return (
        <GestorLayout>
            <Head title={`${ministerio.nombre} - Gestor BPB`} />

            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.ministerios.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <Church className="h-6 w-6 text-blue-600" />
                            {ministerio.nombre}
                        </h1>
                        <p className="text-sm text-gray-500">
                            {servidorCount} servidor{servidorCount === 1 ? '' : 'es'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {canEdit && (
                            <Link href={route('gestor.ministerios.edit', ministerio.id)}>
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

                {/* Card: nombre + descripción */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex items-start gap-3">
                        <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                            <Church className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                {ministerio.nombre}
                            </h2>
                            {ministerio.descripcion ? (
                                <p className="text-sm text-gray-600 mt-1">
                                    {ministerio.descripcion}
                                </p>
                            ) : (
                                <p className="text-sm text-gray-400 italic mt-1">
                                    Sin descripción.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Card: líder */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2 mb-4">
                        <Crown className="h-4 w-4 text-amber-500" />
                        Líder del ministerio
                    </h3>
                    {ministerio.lider ? (
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-amber-50 flex items-center justify-center">
                                <User className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">
                                    {ministerio.lider.nombres} {ministerio.lider.apellidos}
                                </p>
                                <p className="text-xs text-gray-500">Líder registrado</p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400 italic">
                            Este ministerio aún no tiene un líder asignado.
                        </p>
                    )}
                </div>

                {/* Servidores table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b bg-gray-50">
                        <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            Servidores del ministerio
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
                                {ministerio.servidores && ministerio.servidores.length > 0 ? (
                                    ministerio.servidores.map((s) => {
                                        const color = ROL_COLORS[s.pivot.rol] || 'bg-slate-100 text-slate-800 border-slate-200';
                                        return (
                                            <tr key={s.id} className="border-b hover:bg-gray-50">
                                                <td className="px-6 py-4 font-medium text-gray-900">
                                                    {s.nombres} {s.apellidos}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${color}`}
                                                    >
                                                        {ROL_LABELS[s.pivot.rol] || s.pivot.rol}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={2} className="px-6 py-8 text-center text-gray-400 italic">
                                            Este ministerio aún no tiene servidores asignados.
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
