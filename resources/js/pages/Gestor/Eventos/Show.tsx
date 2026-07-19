import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Calendar,
    Clock,
    MapPin,
    Star,
    Hash,
    Image as ImageIcon,
    Users,
    RotateCcw,
    FileText,
    ListChecks,
    Mic,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Ministerio {
    id: number;
    nombre: string;
}

interface Evento {
    id: number;
    slug: string;
    name_es: string;
    name_en: string;
    category: string;
    starts_at: string;
    ends_at: string | null;
    location: string;
    image_path: string | null;
    excerpt_es: string | null;
    excerpt_en: string | null;
    description_es: string | null;
    description_en: string | null;
    agenda_es: string | null;
    agenda_en: string | null;
    speakers_es: string | null;
    speakers_en: string | null;
    is_featured: boolean;
    deleted_at: string | null;
    ministerios: Ministerio[];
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

function formatLongDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('es-DO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
}

function formatTime(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString('es-DO', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function Field({ label, children, full = false }: { label: string; children: React.ReactNode; full?: boolean }) {
    return (
        <div className={cn(full && 'md:col-span-2')}>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                {label}
            </p>
            <div className="text-sm text-gray-900">{children}</div>
        </div>
    );
}

export default function Show({ evento }: { evento: Evento }) {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.user?.permissions ?? [];
    const canEdit = permissions.includes('editar_eventos');
    const canDelete = permissions.includes('eliminar_eventos');

    const status = statusOf(evento);
    const isCancelled = status === 'cancelled';

    const handleDelete = () => {
        if (
            confirm(
                `¿Estás seguro de que deseas cancelar el evento "${evento.name_es}"? Quedará oculto del sitio público pero podrá restaurarse.`
            )
        ) {
            router.delete(route('gestor.eventos.destroy', evento.id));
        }
    };

    const handleRestore = () => {
        if (confirm(`¿Deseas restaurar el evento "${evento.name_es}"?`)) {
            router.patch(route('gestor.eventos.restore', evento.id));
        }
    };

    return (
        <GestorLayout>
            <Head title={`${evento.name_es} - Gestor BPB`} />

            <div className="max-w-5xl mx-auto">
                {/* Cancelled banner */}
                {isCancelled && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                        <Trash2 className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                        <div className="flex-1">
                            <p className="font-semibold text-red-800">Evento cancelado</p>
                            <p className="text-sm text-red-700 mt-0.5">
                                Este evento está oculto del sitio público. Puedes restaurarlo para volver a mostrarlo.
                            </p>
                        </div>
                        {canDelete && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleRestore}
                                className="flex items-center gap-2 text-green-700 border-green-200 hover:bg-green-50"
                            >
                                <RotateCcw className="h-4 w-4" />
                                Restaurar
                            </Button>
                        )}
                    </div>
                )}

                {/* Header */}
                <div className="flex items-start gap-4 mb-6">
                    <Link href={route('gestor.eventos.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10 shrink-0">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span
                                className={cn(
                                    'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold',
                                    categoryColors[evento.category] ?? 'bg-gray-100 text-gray-600'
                                )}
                            >
                                {categoryLabels[evento.category] ?? evento.category}
                            </span>
                            <span
                                className={cn(
                                    'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border',
                                    statusColors[status]
                                )}
                            >
                                {statusLabels[status]}
                            </span>
                            {evento.is_featured && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                    Destacado
                                </span>
                            )}
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <Calendar className="h-6 w-6 text-blue-600 shrink-0" />
                            <span className="break-words">{evento.name_es}</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">{evento.name_en}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                        {canEdit && !isCancelled && (
                            <Link href={route('gestor.eventos.edit', evento.id)}>
                                <Button variant="outline" className="flex items-center gap-2">
                                    <Edit className="h-4 w-4" />
                                    <span className="hidden sm:inline">Editar</span>
                                </Button>
                            </Link>
                        )}
                        {canDelete && !isCancelled && (
                            <Button
                                variant="outline"
                                onClick={handleDelete}
                                className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span className="hidden sm:inline">Cancelar</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Card: detalles del evento */}
                <Card className="mb-6">
                    <CardContent className="p-6">
                        <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <FileText className="h-4 w-4 text-blue-500" />
                            Detalles del evento
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                            <Field label="Nombre (ES)">{evento.name_es}</Field>
                            <Field label="Nombre (EN)">{evento.name_en}</Field>
                            <Field label="Slug">
                                <code className="px-1.5 py-0.5 rounded bg-gray-100 text-xs text-gray-700">
                                    {evento.slug}
                                </code>
                            </Field>
                            <Field label="Categoría">
                                <span
                                    className={cn(
                                        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold',
                                        categoryColors[evento.category] ?? 'bg-gray-100 text-gray-600'
                                    )}
                                >
                                    {categoryLabels[evento.category] ?? evento.category}
                                </span>
                            </Field>
                            <Field label="Fecha de inicio">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                    {formatLongDate(evento.starts_at)}
                                    <span className="text-gray-400">·</span>
                                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                                    {formatTime(evento.starts_at)}
                                </span>
                            </Field>
                            <Field label="Fecha de fin">
                                {evento.ends_at ? (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                        {formatLongDate(evento.ends_at)}
                                        <span className="text-gray-400">·</span>
                                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                                        {formatTime(evento.ends_at)}
                                    </span>
                                ) : (
                                    <span className="text-gray-400 italic">Sin fecha de fin</span>
                                )}
                            </Field>
                            <Field label="Ubicación" full>
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                    {evento.location}
                                </span>
                            </Field>
                            <Field label="Destacado">
                                {evento.is_featured ? (
                                    <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                                        <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                                        Sí
                                    </span>
                                ) : (
                                    <span className="text-gray-500">No</span>
                                )}
                            </Field>
                            <Field label="Estado">
                                <span
                                    className={cn(
                                        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border',
                                        statusColors[status]
                                    )}
                                >
                                    {statusLabels[status]}
                                </span>
                            </Field>
                        </div>
                    </CardContent>
                </Card>

                {/* Card: imagen */}
                <Card className="mb-6">
                    <CardContent className="p-6">
                        <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <ImageIcon className="h-4 w-4 text-blue-500" />
                            Imagen
                        </h2>
                        {evento.image_path ? (
                            <div>
                                <img
                                    src={`/storage/${evento.image_path}`}
                                    alt={evento.name_es}
                                    className="rounded-lg max-h-72 w-auto border border-gray-200"
                                />
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 italic">Este evento no tiene imagen.</p>
                        )}
                    </CardContent>
                </Card>

                {/* Card: contenido */}
                {(evento.excerpt_es ||
                    evento.excerpt_en ||
                    evento.description_es ||
                    evento.description_en ||
                    evento.agenda_es ||
                    evento.agenda_en ||
                    evento.speakers_es ||
                    evento.speakers_en) && (
                    <Card className="mb-6">
                        <CardContent className="p-6 space-y-6">
                            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                                <FileText className="h-4 w-4 text-blue-500" />
                                Contenido
                            </h2>

                            {evento.excerpt_es && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                        Extracto (ES)
                                    </p>
                                    <p className="text-sm text-gray-700">{evento.excerpt_es}</p>
                                </div>
                            )}
                            {evento.excerpt_en && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                        Extracto (EN)
                                    </p>
                                    <p className="text-sm text-gray-700">{evento.excerpt_en}</p>
                                </div>
                            )}
                            {evento.description_es && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                        Descripción (ES)
                                    </p>
                                    <p className="text-sm text-gray-700 whitespace-pre-line">
                                        {evento.description_es}
                                    </p>
                                </div>
                            )}
                            {evento.description_en && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                        Descripción (EN)
                                    </p>
                                    <p className="text-sm text-gray-700 whitespace-pre-line">
                                        {evento.description_en}
                                    </p>
                                </div>
                            )}
                            {(evento.agenda_es || evento.agenda_en) && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1 inline-flex items-center gap-1.5">
                                        <ListChecks className="h-3.5 w-3.5" />
                                        Agenda
                                    </p>
                                    {evento.agenda_es && (
                                        <p className="text-sm text-gray-700 whitespace-pre-line mt-1">
                                            <span className="text-xs text-gray-500">(ES)</span>{' '}
                                            {evento.agenda_es}
                                        </p>
                                    )}
                                    {evento.agenda_en && (
                                        <p className="text-sm text-gray-700 whitespace-pre-line mt-1">
                                            <span className="text-xs text-gray-500">(EN)</span>{' '}
                                            {evento.agenda_en}
                                        </p>
                                    )}
                                </div>
                            )}
                            {(evento.speakers_es || evento.speakers_en) && (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1 inline-flex items-center gap-1.5">
                                        <Mic className="h-3.5 w-3.5" />
                                        Oradores
                                    </p>
                                    {evento.speakers_es && (
                                        <p className="text-sm text-gray-700 whitespace-pre-line mt-1">
                                            <span className="text-xs text-gray-500">(ES)</span>{' '}
                                            {evento.speakers_es}
                                        </p>
                                    )}
                                    {evento.speakers_en && (
                                        <p className="text-sm text-gray-700 whitespace-pre-line mt-1">
                                            <span className="text-xs text-gray-500">(EN)</span>{' '}
                                            {evento.speakers_en}
                                        </p>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Card: ministerios */}
                <Card className="mb-6">
                    <CardContent className="p-6">
                        <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            Ministerios participantes
                            <span className="text-sm font-normal text-gray-500">
                                ({evento.ministerios?.length ?? 0})
                            </span>
                        </h2>
                        {evento.ministerios && evento.ministerios.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {evento.ministerios.map((m) => (
                                    <span
                                        key={m.id}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200"
                                    >
                                        <Hash className="h-3.5 w-3.5 text-blue-500" />
                                        {m.nombre}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 italic">
                                Este evento aún no tiene ministerios asignados.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </GestorLayout>
    );
}
