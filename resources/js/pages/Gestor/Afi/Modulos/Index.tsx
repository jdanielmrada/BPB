import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Search, Plus, Edit, Trash2, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ModuloRow {
    id: number;
    nombre: string;
    descripcion: string | null;
    afi_level_id: number;
    profesor_id: number | null;
    proyectos_count: number;
    level?: { id: number; name_es: string };
    profesor?: { id: number; nombres: string; apellidos: string } | null;
}

interface Level {
    id: number;
    name_es: string;
    name_en: string;
}

interface PaginationProps {
    data: ModuloRow[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function Index({
    modulos,
    levels,
    filters,
}: {
    modulos: PaginationProps;
    levels: Level[];
    filters: { search?: string; afi_level_id?: string };
}) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('gestionar_modulos');
    const canEdit = permissions.includes('gestionar_modulos');
    const canDelete = permissions.includes('gestionar_modulos');

    const [search, setSearch] = useState(filters.search || '');
    const [levelId, setLevelId] = useState(filters.afi_level_id || '');

    const applyFilters = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('gestor.modulos.index'),
            { search: search || undefined, afi_level_id: levelId || undefined },
            { preserveState: true }
        );
    };

    const handleDelete = (id: number, nombre: string) => {
        if (confirm(`¿Estás seguro de que deseas eliminar el módulo "${nombre}"?`)) {
            router.delete(route('gestor.modulos.destroy', id));
        }
    };

    const cleanLabel = (label: string) =>
        label
            .replace(/&laquo;/g, '')
            .replace(/&raquo;/g, '')
            .replace(/&amp;/g, '&')
            .trim();

    // Group modulos by level for display
    const groups: { level: Level | undefined; items: ModuloRow[] }[] = [];
    modulos.data.forEach((m) => {
        const g = groups.find((x) => x.level?.id === m.level?.id);
        if (g) g.items.push(m);
        else groups.push({ level: m.level, items: [m] });
    });

    return (
        <GestorLayout>
            <Head title="Módulos AFI - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Layers className="h-6 w-6 text-blue-600" />
                        Módulos AFI
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Asignaturas dentro de cada nivel (Sanidad Interior, Liderazgo, etc.).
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
                                placeholder="Buscar módulo..."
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
                        <Link href={route('gestor.modulos.create')}>
                            <Button className="flex items-center gap-2 h-10">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nuevo Módulo</span>
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                {groups.length === 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 text-center py-12 text-gray-500">
                        <Layers className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No se encontraron módulos.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            Crea el primer módulo usando el botón "Nuevo Módulo".
                        </p>
                    </div>
                )}

                {groups.map((g) => (
                    <div key={g.level?.id ?? 'none'} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                                <Layers className="h-4 w-4 text-blue-500" />
                                {g.level?.name_es ?? 'Sin nivel'}
                            </h3>
                            <span className="text-xs text-gray-500">{g.items.length} módulo{g.items.length === 1 ? '' : 's'}</span>
                        </div>
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Nombre</th>
                                    <th className="px-6 py-3 font-medium">Profesor</th>
                                    <th className="px-6 py-3 font-medium">Descripción</th>
                                    <th className="px-6 py-3 font-medium text-center">Proyectos</th>
                                    <th className="px-6 py-3 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {g.items.map((m) => (
                                    <tr key={m.id} className="border-b last:border-0 hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{m.nombre}</td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {m.profesor ? `${m.profesor.nombres} ${m.profesor.apellidos}` : '—'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{m.descripcion ?? '—'}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                m.proyectos_count > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'
                                            }`}>
                                                {m.proyectos_count}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-1.5">
                                                {canEdit && (
                                                    <Link href={route('gestor.modulos.edit', m.id)}>
                                                        <Button variant="ghost" size="icon" title="Editar módulo"
                                                            className="h-8 w-8 text-blue-600 hover:text-blue-800">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                )}
                                                {canDelete && (
                                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id, m.nombre)}
                                                        title="Eliminar módulo" className="h-8 w-8 text-red-600 hover:text-red-800">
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
                ))}
            </div>

            {modulos.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{modulos.current_page}</span> de{' '}
                        <span className="font-medium">{modulos.last_page}</span> ·{' '}
                        <span className="font-medium">{modulos.total}</span> resultado
                        {modulos.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {modulos.links.map((link, i) => {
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
