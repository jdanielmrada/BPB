import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Users,
    Eye,
    ChevronLeft,
    ChevronRight,
    BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CohorteRow {
    id: number;
    nombre: string;
    afi_level_id: number;
    fecha_inicio: string;
    activa: boolean;
    profesor_id: number | null;
    seccion: string | null;
    estudiantes_count: number;
    level?: { id: number; name_es: string; name_en: string };
    profesor?: { id: number; nombres: string; apellidos: string } | null;
}

interface Level {
    id: number;
    name_es: string;
    name_en: string;
}

interface PaginationProps {
    data: CohorteRow[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function Index({
    cohortes,
    levels,
    filters,
}: {
    cohortes: PaginationProps;
    levels: Level[];
    filters: { search?: string; afi_level_id?: string };
}) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('inscribir_estudiante');
    const canEdit = permissions.includes('inscribir_estudiante');
    const canDelete = permissions.includes('inscribir_estudiante');
    const canView = permissions.includes('ver_afi');

    const [search, setSearch] = useState(filters.search || '');
    const [levelId, setLevelId] = useState(filters.afi_level_id || '');

    const applyFilters = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('gestor.cohortes.index'),
            { search: search || undefined, afi_level_id: levelId || undefined },
            { preserveState: true }
        );
    };

    const handleDelete = (id: number, nombre: string) => {
        if (confirm(`¿Estás seguro de que deseas eliminar la cohorte "${nombre}"?`)) {
            router.delete(route('gestor.cohortes.destroy', id));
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
            <Head title="Cohortes AFI - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="h-6 w-6 text-blue-600" />
                        Cohortes AFI
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Gestiona las cohortes de la Academia AFI.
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
                                placeholder="Buscar cohorte..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 w-full"
                            />
                        </div>
                        <select
                            value={levelId}
                            onChange={(e) => setLevelId(e.target.value)}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            aria-label="Filtrar por nivel"
                        >
                            <option value="">Todos los niveles</option>
                            {levels.map((l) => (
                                <option key={l.id} value={l.id}>
                                    {l.name_es}
                                </option>
                            ))}
                        </select>
                        <Button type="submit" variant="outline" className="h-10">
                            Filtrar
                        </Button>
                    </form>
                    {canCreate && (
                        <Link href={route('gestor.cohortes.create')}>
                            <Button className="flex items-center gap-2 h-10">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nueva Cohorte</span>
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
                                <th className="px-6 py-4 font-medium">Nombre</th>
                                <th className="px-6 py-4 font-medium">Nivel</th>
                                <th className="px-6 py-4 font-medium">Profesor</th>
                                <th className="px-6 py-4 font-medium text-center">Sección</th>
                                <th className="px-6 py-4 font-medium">Fecha de inicio</th>
                                <th className="px-6 py-4 font-medium text-center">Estudiantes</th>
                                <th className="px-6 py-4 font-medium text-center">Activa</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cohortes.data.map((c: CohorteRow) => (
                                <tr key={c.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {c.nombre}
                                    </td>
                                    <td className="px-6 py-4">
                                        {c.level?.name_es ?? '—'}
                                    </td>
                                    <td className="px-6 py-4">
                                        {c.profesor
                                            ? `${c.profesor.nombres} ${c.profesor.apellidos}`
                                            : <span className="text-gray-400 italic">—</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {c.seccion
                                            ? <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">{c.seccion}</span>
                                            : <span className="text-gray-400">—</span>}
                                    </td>
                                    <td className="px-6 py-4">{c.fecha_inicio}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                c.estudiantes_count > 0
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {c.estudiantes_count}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                c.activa
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {c.activa ? 'Sí' : 'No'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1.5">
                                            {canView && (
                                                <Link href={route('gestor.cohortes.show', c.id)}>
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
                                                <Link href={route('gestor.cohortes.edit', c.id)}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Editar cohorte"
                                                        className="h-8 w-8 text-blue-600 hover:text-blue-800"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            )}
                                            {canDelete && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(c.id, c.nombre)}
                                                    title="Eliminar cohorte"
                                                    className="h-8 w-8 text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {cohortes.data.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No se encontraron cohortes.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            {filters.search
                                ? 'Intenta con otro término de búsqueda.'
                                : 'Crea la primera cohorte usando el botón "Nueva Cohorte".'}
                        </p>
                    </div>
                )}
            </div>

            {cohortes.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{cohortes.current_page}</span> de{' '}
                        <span className="font-medium">{cohortes.last_page}</span> ·{' '}
                        <span className="font-medium">{cohortes.total}</span> resultado
                        {cohortes.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {cohortes.links.map((link, i) => {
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
