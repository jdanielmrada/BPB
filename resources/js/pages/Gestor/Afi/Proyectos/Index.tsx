import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import {
    Search,
    Plus,
    Edit,
    Eye,
    ChevronLeft,
    ChevronRight,
    FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ProyectoRow {
    id: number;
    calificacion: number | null;
    estado: 'pendiente' | 'aprobado' | 'reprobado' | null;
    modulo_id: number | null;
    afi_student: {
        id: number;
        persona: { id: number; nombres: string; apellidos: string };
        cohorte: { id: number; nombre: string } | null;
    } | null;
    modulo?: { id: number; nombre: string; level?: { name_es: string } } | null;
}

interface CohorteLite {
    id: number;
    nombre: string;
}

interface ModuloOption {
    id: number;
    nombre: string;
    afi_level_id: number;
    level?: { id: number; name_es: string };
}

interface PaginationProps {
    data: ProyectoRow[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

const ESTADO_COLORS: Record<string, string> = {
    pendiente: 'bg-amber-100 text-amber-800',
    aprobado: 'bg-green-100 text-green-800',
    reprobado: 'bg-red-100 text-red-800',
};

const ESTADO_LABELS: Record<string, string> = {
    pendiente: 'Pendiente',
    aprobado: 'Aprobado',
    reprobado: 'Reprobado',
};

export default function Index({
    proyectos,
    cohortes,
    modulos,
    filters,
}: {
    proyectos: PaginationProps;
    cohortes: CohorteLite[];
    modulos: ModuloOption[];
    filters: { search?: string; cohorte_id?: string; estado?: string; modulo_id?: string };
}) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('evaluar_proyecto');
    const canEdit = permissions.includes('evaluar_proyecto');
    const canView = permissions.includes('evaluar_proyecto');

    const [cohorteId, setCohorteId] = useState(filters.cohorte_id || '');
    const [estado, setEstado] = useState(filters.estado || '');
    const [moduloId, setModuloId] = useState(filters.modulo_id || '');

    const applyFilters = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('gestor.proyectos.index'),
            {
                cohorte_id: cohorteId || undefined,
                estado: estado || undefined,
                modulo_id: moduloId || undefined,
            },
            { preserveState: true }
        );
    };

    const cleanLabel = (label: string) =>
        label
            .replace(/&laquo;/g, '')
            .replace(/&raquo;/g, '')
            .replace(/&amp;/g, '&')
            .trim();

    return (
        <GestorLayout>
            <Head title="Proyectos AFI - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <FileText className="h-6 w-6 text-blue-600" />
                        Evaluación de Proyectos
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Calificaciones, estado y retroalimentación de proyectos AFI.
                    </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <form onSubmit={applyFilters} className="flex gap-2 flex-1 md:w-auto">
                        <select
                            value={moduloId}
                            onChange={(e) => setModuloId(e.target.value)}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            aria-label="Filtrar por módulo"
                        >
                            <option value="">Todos los módulos</option>
                            {modulos.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.nombre}
                                </option>
                            ))}
                        </select>
                        <select
                            value={cohorteId}
                            onChange={(e) => setCohorteId(e.target.value)}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            aria-label="Filtrar por cohorte"
                        >
                            <option value="">Todas las cohortes</option>
                            {cohortes.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.nombre}
                                </option>
                            ))}
                        </select>
                        <select
                            value={estado}
                            onChange={(e) => setEstado(e.target.value)}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            aria-label="Filtrar por estado"
                        >
                            <option value="">Todos los estados</option>
                            <option value="pendiente">Pendiente</option>
                            <option value="aprobado">Aprobado</option>
                            <option value="reprobado">Reprobado</option>
                        </select>
                        <Button type="submit" variant="outline" className="h-10">
                            Filtrar
                        </Button>
                    </form>
                    {canCreate && (
                        <Link href={route('gestor.proyectos.create')}>
                            <Button className="flex items-center gap-2 h-10">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nueva Evaluación</span>
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-4 font-medium">Estudiante</th>
                                <th className="px-6 py-4 font-medium">Cohorte</th>
                                <th className="px-6 py-4 font-medium">Módulo</th>
                                <th className="px-6 py-4 font-medium text-center">Calificación</th>
                                <th className="px-6 py-4 font-medium text-center">Estado</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {proyectos.data.map((p: ProyectoRow) => (
                                <tr key={p.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {p.afi_student?.persona
                                            ? `${p.afi_student.persona.nombres} ${p.afi_student.persona.apellidos}`
                                            : '—'}
                                    </td>
                                    <td className="px-6 py-4">
                                        {p.afi_student?.cohorte?.nombre ?? '—'}
                                    </td>
                                    <td className="px-6 py-4">
                                        {p.modulo
                                            ? <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">{p.modulo.nombre}</span>
                                            : <span className="text-gray-400">—</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {p.calificacion !== null ? p.calificacion : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {p.estado && (
                                            <span
                                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                    ESTADO_COLORS[p.estado] || 'bg-slate-100 text-slate-700'
                                                }`}
                                            >
                                                {ESTADO_LABELS[p.estado] || p.estado}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1.5">
                                            {canView && (
                                                <Link href={route('gestor.proyectos.show', p.id)}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Ver detalle"
                                                        className="h-8 w-8 text-slate-600 hover:text-slate-800"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            )}
                                            {canEdit && (
                                                <Link href={route('gestor.proyectos.edit', p.id)}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Editar evaluación"
                                                        className="h-8 w-8 text-blue-600 hover:text-blue-800"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {proyectos.data.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No hay evaluaciones registradas.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            Crea la primera evaluación usando el botón "Nueva Evaluación".
                        </p>
                    </div>
                )}
            </div>

            {proyectos.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{proyectos.current_page}</span> de{' '}
                        <span className="font-medium">{proyectos.last_page}</span> ·{' '}
                        <span className="font-medium">{proyectos.total}</span> resultado
                        {proyectos.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {proyectos.links.map((link, i) => {
                            const isPrev = cleanLabel(link.label).includes('Previous') || link.label.includes('«');
                            const isNext = cleanLabel(link.label).includes('Next') || link.label.includes('»');
                            const label = cleanLabel(link.label);
                            return (
                                <Button
                                    key={i}
                                    variant={link.active ? 'default' : 'outline'}
                                    size="sm"
                                    disabled={!link.url}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                    className="h-8 min-w-[2rem] px-2"
                                >
                                    {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> : isNext ? <ChevronRight className="h-3.5 w-3.5" /> : label}
                                </Button>
                            );
                        })}
                    </div>
                </div>
            )}
        </GestorLayout>
    );
}
