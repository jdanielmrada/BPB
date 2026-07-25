import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Church,
    Eye,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface MinisterioIndex {
    id: number;
    nombre: string;
    descripcion: string | null;
    servidores_count: number;
    lider: { id: number; nombres: string; apellidos: string } | null;
}

interface PaginationProps {
    data: MinisterioIndex[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function Index({ ministerios, filters }: { ministerios: PaginationProps; filters: { search?: string } }) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('crear_ministerios');
    const canEdit = permissions.includes('editar_ministerios');
    const canDelete = permissions.includes('eliminar_ministerios');
    const canView = permissions.includes('ver_ministerios');

    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(route('gestor.ministerios.index'), { search }, { preserveState: true });
    };

    const handleDelete = (id: number, nombre: string) => {
        if (confirm(`¿Estás seguro de que deseas eliminar el ministerio "${nombre}"? Las personas NO se eliminarán, solo se desvincularán.`)) {
            router.delete(route('gestor.ministerios.destroy', id));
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
            <Head title="Ministerios - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Church className="h-6 w-6 text-blue-600" />
                        Ministerios
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Gestiona los ministerios, sus administradores y miembros.
                    </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <form onSubmit={handleSearch} className="relative flex-1 md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <Input
                            type="search"
                            placeholder="Buscar ministerio..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10 w-full"
                        />
                    </form>
                    {canCreate && (
                        <Link href={route('gestor.ministerios.create')}>
                            <Button className="flex items-center gap-2">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nuevo Ministerio</span>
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
                                <th className="px-6 py-4 font-medium">Administrador</th>
                                <th className="px-6 py-4 font-medium text-center">Servidores</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ministerios.data.map((m: MinisterioIndex) => (
                                <tr
                                    key={m.id}
                                    className="border-b hover:bg-gray-50 transition-colors"
                                >
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <Church className="h-4 w-4 text-blue-500" />
                                            <div>
                                                <p className="font-medium text-gray-900">{m.nombre}</p>
                                                {m.descripcion && (
                                                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                                                        {m.descripcion}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {m.lider
                                            ? `${m.lider.nombres} ${m.lider.apellidos}`
                                            : <span className="text-gray-400 italic">—</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                m.servidores_count > 0
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {m.servidores_count}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1.5">
                                            {canView && (
                                                <Link href={route('gestor.ministerios.show', m.id)}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Ver detalle"
                                                        className="h-8 w-8 text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            )}
                                            {canEdit && (
                                                <Link href={route('gestor.ministerios.edit', m.id)}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Editar ministerio"
                                                        className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            )}
                                            {canDelete && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(m.id, m.nombre)}
                                                    title="Eliminar ministerio"
                                                    className="h-8 w-8 text-red-600 hover:text-red-800 hover:bg-red-50"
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

                {ministerios.data.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <Church className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No se encontraron ministerios.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            {filters.search
                                ? 'Intenta con otro término de búsqueda.'
                                : 'Crea el primer ministerio usando el botón "Nuevo Ministerio".'}
                        </p>
                    </div>
                )}
            </div>

            {ministerios.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{ministerios.current_page}</span> de{' '}
                        <span className="font-medium">{ministerios.last_page}</span> ·{' '}
                        <span className="font-medium">{ministerios.total}</span> resultado
                        {ministerios.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {ministerios.links.map((link, i) => {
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
