import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Search, Plus, Edit, Trash2, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface NivelRow {
    id: number;
    name_es: string;
    name_en: string;
    order: number;
    color_token: string;
    icon_name: string;
    cohortes_count: number;
    modulos_count: number;
}

interface PaginationProps {
    data: NivelRow[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function Index({
    niveles,
    filters,
}: {
    niveles: PaginationProps;
    filters: { search?: string };
}) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('gestionar_niveles');
    const canEdit = permissions.includes('gestionar_niveles');
    const canDelete = permissions.includes('gestionar_niveles');

    const [search, setSearch] = useState(filters.search || '');

    const applyFilters = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('gestor.niveles.index'),
            { search: search || undefined },
            { preserveState: true }
        );
    };

    const handleDelete = (id: number, name: string) => {
        if (confirm(`¿Estás seguro de que deseas eliminar el nivel "${name}"?`)) {
            router.delete(route('gestor.niveles.destroy', id));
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
            <Head title="Niveles AFI - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="h-6 w-6 text-blue-600" />
                        Niveles AFI
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Gestiona los niveles de la Academia AFI (Afírmate, Fórmate, Intégrate).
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
                                placeholder="Buscar nivel..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 w-full"
                            />
                        </div>
                        <Button type="submit" variant="outline" className="h-10">
                            Filtrar
                        </Button>
                    </form>
                    {canCreate && (
                        <Link href={route('gestor.niveles.create')}>
                            <Button className="flex items-center gap-2 h-10">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nuevo Nivel</span>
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
                                <th className="px-6 py-4 font-medium">Orden</th>
                                <th className="px-6 py-4 font-medium">Nombre</th>
                                <th className="px-6 py-4 font-medium text-center">Cohortes</th>
                                <th className="px-6 py-4 font-medium text-center">Módulos</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {niveles.data.map((n: NivelRow) => (
                                <tr key={n.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono text-gray-900">
                                        {n.order}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900">{n.name_es}</div>
                                        <div className="text-xs text-gray-500">{n.name_en}</div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                n.cohortes_count > 0
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {n.cohortes_count}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                n.modulos_count > 0
                                                    ? 'bg-purple-100 text-purple-800'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {n.modulos_count}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1.5">
                                            {canEdit && (
                                                <Link href={route('gestor.niveles.edit', n.id)}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Editar nivel"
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
                                                    onClick={() => handleDelete(n.id, n.name_es)}
                                                    title="Eliminar nivel"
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

                {niveles.data.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No se encontraron niveles.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            Crea el primer nivel usando el botón "Nuevo Nivel".
                        </p>
                    </div>
                )}
            </div>

            {niveles.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{niveles.current_page}</span> de{' '}
                        <span className="font-medium">{niveles.last_page}</span> ·{' '}
                        <span className="font-medium">{niveles.total}</span> resultado
                        {niveles.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {niveles.links.map((link, i) => {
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
