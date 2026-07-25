import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Calendar,
    MapPin,
    Eye,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    Users,
    LayoutGrid,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface Evento {
    id: number;
    slug: string;
    name_es: string;
    name_en: string;
    category: string;
    starts_at: string;
    ends_at: string | null;
    location: string;
    is_featured: boolean;
    ministerios_count: number;
    deleted_at: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginationData {
    data: Evento[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

interface IndexFilters {
    search?: string;
    category?: string;
    status?: string;
}

const categoryColors: Record<string, string> = {
    conference: 'bg-bpb-yellow/20 text-bpb-yellow-dark',
    retreat: 'bg-bpb-green/15 text-bpb-green-dark',
    youth: 'bg-bpb-lavender/25 text-bpb-lavender-dark',
    family: 'bg-bpb-sky/25 text-bpb-sky-dark',
    outreach: 'bg-bpb-coral/25 text-bpb-coral-dark',
    worship: 'bg-bpb-blush/25 text-bpb-blush-dark',
};

const categoryLabels: Record<string, string> = {
    conference: 'Conferencia',
    retreat: 'Retiro',
    youth: 'Jóvenes',
    family: 'Familia',
    outreach: 'Alcance',
    worship: 'Adoración',
};

const statusLabels: Record<string, string> = {
    upcoming: 'Próximo',
    ongoing: 'En curso',
    past: 'Pasado',
    cancelled: 'Cancelado',
};

const statusColors: Record<string, string> = {
    upcoming: 'bg-green-100 text-green-800 border-green-200',
    ongoing: 'bg-amber-100 text-amber-800 border-amber-200',
    past: 'bg-gray-100 text-gray-600 border-gray-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
};

function statusOf(e: Evento): 'upcoming' | 'ongoing' | 'past' | 'cancelled' {
    if (e.deleted_at) return 'cancelled';
    const now = Date.now();
    if (new Date(e.starts_at).getTime() > now) return 'upcoming';
    if (e.ends_at && new Date(e.ends_at).getTime() < now) return 'past';
    return 'ongoing';
}

function formatEventDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('es-DO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export default function Index({
    eventos,
    filters,
    categories,
}: {
    eventos: PaginationData;
    filters: IndexFilters;
    categories: string[];
}) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canCreate = permissions.includes('crear_eventos');
    const canEdit = permissions.includes('editar_eventos');
    const canDelete = permissions.includes('eliminar_eventos');
    const canView = permissions.includes('ver_eventos');

    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || 'all');
    const [status, setStatus] = useState(filters.status || 'all');

    const applyFilters = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('gestor.eventos.index'),
            {
                search: search || undefined,
                category: category && category !== 'all' ? category : undefined,
                status: status && status !== 'all' ? status : undefined,
            },
            { preserveState: true }
        );
    };

    const handleDelete = (id: number, nombre: string) => {
        if (
            confirm(
                `¿Estás seguro de que deseas cancelar el evento "${nombre}"? El evento quedará oculto del sitio público pero podrá restaurarse.`
            )
        ) {
            router.delete(route('gestor.eventos.destroy', id));
        }
    };

    const handleRestore = (id: number, nombre: string) => {
        if (confirm(`¿Deseas restaurar el evento "${nombre}"?`)) {
            router.patch(route('gestor.eventos.restore', id));
        }
    };

    const cleanLabel = (label: string) =>
        label
            .replace(/&laquo;/g, '')
            .replace(/&raquo;/g, '')
            .replace(/&amp;/g, '&')
            .trim();

    const hasActiveFilters = !!filters.search || !!filters.category || !!filters.status;

    return (
        <GestorLayout>
            <Head title="Eventos - Gestor BPB" />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Calendar className="h-6 w-6 text-blue-600" />
                        Eventos
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Gestiona los eventos de la iglesia, sus fechas y ministerios asociados.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Link href={route('gestor.eventos.horario')}>
                        <Button variant="outline" className="flex items-center gap-2">
                            <LayoutGrid className="h-4 w-4" />
                            <span className="hidden sm:inline">Ver Horario</span>
                        </Button>
                    </Link>
                    {canCreate && (
                        <Link href={route('gestor.eventos.create')}>
                            <Button className="flex items-center gap-2">
                                <Plus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nuevo Evento</span>
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            {/* Filters */}
            <form
                onSubmit={applyFilters}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3"
            >
                <div className="relative md:col-span-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-400" />
                    </div>
                    <Input
                        type="search"
                        placeholder="Buscar evento por nombre..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 w-full"
                    />
                </div>

                <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                        <SelectValue placeholder="Categoría" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas las categorías</SelectItem>
                        {categories.map((c) => (
                            <SelectItem key={c} value={c}>
                                {categoryLabels[c] ?? c}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                        <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos los estados</SelectItem>
                        <SelectItem value="upcoming">Próximos</SelectItem>
                        <SelectItem value="ongoing">En curso</SelectItem>
                        <SelectItem value="past">Pasados</SelectItem>
                        <SelectItem value="cancelled">Cancelados</SelectItem>
                    </SelectContent>
                </Select>

                <div className="md:col-span-4 flex items-center gap-2">
                    <Button type="submit" className="flex items-center gap-2">
                        <Search className="h-4 w-4" />
                        Aplicar filtros
                    </Button>
                    {hasActiveFilters && (
                        <Link href={route('gestor.eventos.index')}>
                            <Button type="button" variant="outline">
                                Limpiar
                            </Button>
                        </Link>
                    )}
                </div>
            </form>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-4 font-medium">Nombre</th>
                                <th className="px-6 py-4 font-medium">Categoría</th>
                                <th className="px-6 py-4 font-medium">Fecha inicio</th>
                                <th className="px-6 py-4 font-medium">Ubicación</th>
                                <th className="px-6 py-4 font-medium">Estado</th>
                                <th className="px-6 py-4 font-medium text-center">Ministerios</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {eventos.data.map((e: Evento) => {
                                const status = statusOf(e);
                                const isCancelled = status === 'cancelled';
                                return (
                                    <tr
                                        key={e.id}
                                        className={cn(
                                            'border-b transition-colors',
                                            isCancelled ? 'bg-red-50/40 hover:bg-red-50' : 'hover:bg-gray-50'
                                        )}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-start gap-2">
                                                <Calendar className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <p className="font-medium text-gray-900">{e.name_es}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                                                        {e.name_en}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold',
                                                    categoryColors[e.category] ?? 'bg-gray-100 text-gray-600'
                                                )}
                                            >
                                                {categoryLabels[e.category] ?? e.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {formatEventDate(e.starts_at)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 text-gray-600">
                                                <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                                <span className="line-clamp-1 max-w-[180px]">
                                                    {e.location}
                                                </span>
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border',
                                                    statusColors[status]
                                                )}
                                            >
                                                {statusLabels[status]}
                                            </span>
                                            {isCancelled && (
                                                <span className="ml-1.5 text-[10px] font-bold uppercase text-red-700">
                                                    Eliminado
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
                                                    e.ministerios_count > 0
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-gray-100 text-gray-500'
                                                )}
                                            >
                                                <Users className="h-3 w-3" />
                                                {e.ministerios_count}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-1.5">
                                                {canView && !isCancelled && (
                                                    <Link href={route('gestor.eventos.show', e.id)}>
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
                                                {canEdit && !isCancelled && (
                                                    <Link href={route('gestor.eventos.edit', e.id)}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            title="Editar evento"
                                                            className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                )}
                                                {isCancelled && canDelete && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleRestore(e.id, e.name_es)}
                                                        title="Restaurar evento"
                                                        className="h-8 w-8 text-green-600 hover:text-green-800 hover:bg-green-50"
                                                    >
                                                        <RotateCcw className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                {canDelete && !isCancelled && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(e.id, e.name_es)}
                                                        title="Cancelar evento"
                                                        className="h-8 w-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {eventos.data.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">No se encontraron eventos.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            {hasActiveFilters
                                ? 'Intenta ajustar los filtros de búsqueda.'
                                : 'Crea el primer evento usando el botón "Nuevo Evento".'}
                        </p>
                    </div>
                )}
            </div>

            {eventos.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                    <p>
                        Página <span className="font-medium">{eventos.current_page}</span> de{' '}
                        <span className="font-medium">{eventos.last_page}</span> ·{' '}
                        <span className="font-medium">{eventos.total}</span> resultado
                        {eventos.total === 1 ? '' : 's'}
                    </p>
                    <div className="flex items-center gap-1">
                        {eventos.links.map((link, i) => {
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
                                    {isPrev ? (
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                    ) : isNext ? (
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    ) : (
                                        label
                                    )}
                                </Button>
                            );
                        })}
                    </div>
                </div>
            )}
        </GestorLayout>
    );
}
