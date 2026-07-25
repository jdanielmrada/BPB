import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Eye,
    ChevronLeft,
    ChevronRight,
    BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Curso {
    id: number;
    name_es: string;
    name_en: string;
    summary_es: string | null;
    summary_en: string | null;
    order: number;
    duration_hours: number | null;
    afi_level_id: number | null;
    ediciones_count: number;
    level?: { id: number; name_es: string; name_en: string } | null;
    profesor?: { id: number; nombres: string; apellidos: string } | null;
}

interface Level {
    id: number;
    name_es: string;
    name_en: string;
}

interface PaginationProps {
    data: Curso[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function Index({
    cursos,
    levels,
    filters,
}: {
    cursos: PaginationProps;
    levels: Level[];
    filters: { search?: string; afi_level_id?: string };
}) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('gestionar_cursos');
    const canEdit = permissions.includes('gestionar_cursos');
    const canDelete = permissions.includes('gestionar_cursos');
    const canView = permissions.includes('gestionar_cursos');

    const [search, setSearch] = useState(filters.search || '');
    const [levelId, setLevelId] = useState(filters.afi_level_id || '');

    const applyFilters = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('gestor.cursos.index'),
            { search: search || undefined, afi_level_id: levelId || undefined },
            { preserveState: true }
        );
    };

    const handleDelete = (id: number, nombre: string) => {
        if (confirm(`¿Estás seguro de que deseas eliminar el curso "${nombre}"?`)) {
            router.delete(route('gestor.cursos.destroy', id));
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
            <Head title="Cursos AFI - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="h-6 w-6 text-blue-600" />
                        Cursos AFI
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Gestiona los cursos de la Academia AFI y sus ediciones.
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
                                placeholder="Buscar curso..."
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
                            <option value="0">Sin nivel</option>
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
                        <Link href={route('gestor.cursos.create')}>
                            <Button className="flex items-center gap-2 h-10">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nuevo Curso</span>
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
                                <th className="px-6 py-4 font-medium text-center">Duración</th>
                                <th className="px-6 py-4 font-medium text-center">Ediciones</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cursos.data.map((c: Curso) => (
                                <tr key={c.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        <div>{c.name_es}</div>
                                        <div className="text-xs text-gray-500 font-normal">{c.name_en}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {c.level ? (
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                                                {c.level.name_es}
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">
                                                Sin nivel
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {c.profesor ? `${c.profesor.nombres} ${c.profesor.apellidos}` : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-center text-gray-700">
                                        {c.duration_hours != null ? `${c.duration_hours} hrs` : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                c.ediciones_count > 0
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {c.ediciones_count}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1.5">
                                            {canView && (
                                                <Link href={route('gestor.cursos.show', c.id)}>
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
                                                <Link href={route('gestor.cursos.edit', c.id)}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Editar curso"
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
                                                    onClick={() => handleDelete(c.id, c.name_es)}
                                                    title="Eliminar curso"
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

                {cursos.data.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No se encontraron cursos.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            {filters.search
                                ? 'Intenta con otro término de búsqueda.'
                                : 'Crea el primer curso usando el botón "Nuevo Curso".'}
                        </p>
                    </div>
                )}
            </div>

            {cursos.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{cursos.current_page}</span> de{' '}
                        <span className="font-medium">{cursos.last_page}</span> ·{' '}
                        <span className="font-medium">{cursos.total}</span> resultado
                        {cursos.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {cursos.links.map((link, i) => {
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
