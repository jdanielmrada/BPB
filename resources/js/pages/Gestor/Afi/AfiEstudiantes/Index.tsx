import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import {
    Search,
    Plus,
    Trash2,
    Users,
    ChevronLeft,
    ChevronRight,
    UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface EstudianteRow {
    id: number;
    cohorte_id: number | null;
    mentor_id: number | null;
    persona: { id: number; nombres: string; apellidos: string };
    cohorte: { id: number; nombre: string } | null;
    mentor: { id: number; nombres: string; apellidos: string } | null;
}

interface CohorteLite {
    id: number;
    nombre: string;
}

interface PaginationProps {
    data: EstudianteRow[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function Index({
    estudiantes,
    cohortes,
    filters,
}: {
    estudiantes: PaginationProps;
    cohortes: CohorteLite[];
    filters: { search?: string; cohorte_id?: string };
}) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('inscribir_estudiante');
    const canDelete = permissions.includes('inscribir_estudiante');

    const [search, setSearch] = useState(filters.search || '');
    const [cohorteId, setCohorteId] = useState(filters.cohorte_id || '');

    const applyFilters = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('gestor.afi-estudiantes.index'),
            { search: search || undefined, cohorte_id: cohorteId || undefined },
            { preserveState: true }
        );
    };

    const handleUnenroll = (id: number, personaName: string) => {
        if (confirm(`¿Desinscribir a ${personaName} de la cohorte?`)) {
            router.delete(route('gestor.afi-estudiantes.destroy', id));
        }
    };

    const cleanLabel = (label: string) =>
        label
            .replace(/&laquo;/g, '')
            .replace(/&raquo;/g, '')
            .replace(/&amp;/g, '&')
            .trim();

    return (
        <GestorLayout>
            <Head title="Estudiantes AFI - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <UserCheck className="h-6 w-6 text-blue-600" />
                        Estudiantes AFI
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Inscripciones de personas en cohortes con asignación de mentor.
                    </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <form onSubmit={applyFilters} className="flex gap-2 flex-1 md:w-auto">
                        <div className="relative flex-1 md:w-56">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-gray-400" />
                            </div>
                            <Input
                                type="search"
                                placeholder="Buscar persona..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 w-full"
                            />
                        </div>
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
                        <Button type="submit" variant="outline" className="h-10">
                            Filtrar
                        </Button>
                    </form>
                    {canCreate && (
                        <Link href={route('gestor.afi-estudiantes.create')}>
                            <Button className="flex items-center gap-2 h-10">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nueva Inscripción</span>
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
                                <th className="px-6 py-4 font-medium">Persona</th>
                                <th className="px-6 py-4 font-medium">Cohorte</th>
                                <th className="px-6 py-4 font-medium">Mentor</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {estudiantes.data.map((e: EstudianteRow) => (
                                <tr key={e.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {e.persona.nombres} {e.persona.apellidos}
                                    </td>
                                    <td className="px-6 py-4">
                                        {e.cohorte?.nombre ?? '—'}
                                    </td>
                                    <td className="px-6 py-4">
                                        {e.mentor
                                            ? `${e.mentor.nombres} ${e.mentor.apellidos}`
                                            : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {canDelete && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    handleUnenroll(
                                                        e.id,
                                                        `${e.persona.nombres} ${e.persona.apellidos}`
                                                    )
                                                }
                                                title="Desinscribir"
                                                className="h-8 w-8 text-red-600 hover:text-red-800"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {estudiantes.data.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No hay estudiantes inscritos.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            {filters.search || filters.cohorte_id
                                ? 'Intenta con otros filtros.'
                                : 'Crea la primera inscripción usando el botón "Nueva Inscripción".'}
                        </p>
                    </div>
                )}
            </div>

            {estudiantes.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{estudiantes.current_page}</span> de{' '}
                        <span className="font-medium">{estudiantes.last_page}</span> ·{' '}
                        <span className="font-medium">{estudiantes.total}</span> resultado
                        {estudiantes.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {estudiantes.links.map((link, i) => {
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
