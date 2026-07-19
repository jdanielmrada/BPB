import React, { useMemo, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save, Loader2, Calendar, Image as ImageIcon, Star, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Ministerio {
    id: number;
    nombre: string;
}

interface CreateProps {
    ministerios: Ministerio[];
    categories: string[];
}

const categoryLabels: Record<string, string> = {
    conference: 'Conferencia',
    retreat: 'Retiro',
    youth: 'Jóvenes',
    family: 'Familia',
    outreach: 'Alcance',
    worship: 'Adoración',
};

const categoryColors: Record<string, string> = {
    conference: 'bg-bpb-yellow/20 text-bpb-yellow-dark',
    retreat: 'bg-bpb-green/15 text-bpb-green-dark',
    youth: 'bg-bpb-lavender/25 text-bpb-lavender-dark',
    family: 'bg-bpb-sky/25 text-bpb-sky-dark',
    outreach: 'bg-bpb-coral/25 text-bpb-coral-dark',
    worship: 'bg-bpb-blush/25 text-bpb-blush-dark',
};

const slugify = (text: string): string =>
    text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

function toLocalDateTimeInput(value: string | null | undefined): string {
    if (!value) return '';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalDateTimeInput(value: string): string {
    if (!value) return '';
    const d = new Date(value);
    return d.toISOString();
}

export default function Create({ ministerios, categories }: CreateProps) {
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors, transform } = useForm<{
        name_es: string;
        name_en: string;
        slug: string;
        category: string;
        starts_at: string;
        ends_at: string;
        location: string;
        image: File | null;
        excerpt_es: string;
        excerpt_en: string;
        description_es: string;
        description_en: string;
        agenda_es: string;
        agenda_en: string;
        speakers_es: string;
        speakers_en: string;
        is_featured: boolean;
        ministerios: number[];
    }>({
        name_es: '',
        name_en: '',
        slug: '',
        category: categories[0] ?? 'conference',
        starts_at: '',
        ends_at: '',
        location: '',
        image: null,
        excerpt_es: '',
        excerpt_en: '',
        description_es: '',
        description_en: '',
        agenda_es: '',
        agenda_en: '',
        speakers_es: '',
        speakers_en: '',
        is_featured: false,
        ministerios: [],
    });

    const sortedMinisterios = useMemo(
        () => [...ministerios].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
        [ministerios],
    );

    const handleNameEsBlur = () => {
        if (data.slug.trim() === '' && data.name_es.trim() !== '') {
            setData('slug', slugify(data.name_es));
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData('image', file);
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImagePreview(file ? URL.createObjectURL(file) : null);
    };

    const toggleMinisterio = (id: number, checked: boolean) => {
        if (checked) {
            setData('ministerios', [...data.ministerios, id]);
        } else {
            setData(
                'ministerios',
                data.ministerios.filter((mid) => mid !== id),
            );
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        // Inertia converts the data object to FormData automatically when a File
        // is present, but we still need to re-shape the datetime-local strings
        // into proper ISO datetimes for the backend validation.
        transform((d) => ({
            ...d,
            starts_at: d.starts_at ? fromLocalDateTimeInput(d.starts_at) : d.starts_at,
            ends_at: d.ends_at ? fromLocalDateTimeInput(d.ends_at) : '',
            is_featured: d.is_featured ? 1 : 0,
        }));
        post(route('gestor.eventos.store'));
    };

    return (
        <GestorLayout>
            <Head title="Nuevo Evento - Gestor BPB" />

            <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.eventos.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <Calendar className="h-6 w-6 text-blue-600" />
                            Nuevo Evento
                        </h1>
                        <p className="text-sm text-gray-500">
                            Crea un evento con contenido bilingüe, imagen y ministerios participantes.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-10">
                        {/* Sección: Nombres */}
                        <section className="space-y-6">
                            <header>
                                <h2 className="text-lg font-semibold text-gray-900">Nombre del evento</h2>
                                <p className="text-sm text-gray-500">Título en ambos idiomas y slug para la URL pública.</p>
                            </header>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name_es">
                                        Nombre (ES) <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="name_es"
                                        value={data.name_es}
                                        onChange={(e) => setData('name_es', e.target.value)}
                                        onBlur={handleNameEsBlur}
                                        placeholder="Ej. Conferencia de Avivamiento 2026"
                                        className={errors.name_es ? 'border-red-500' : ''}
                                    />
                                    {errors.name_es && <p className="text-red-500 text-sm">{errors.name_es}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="name_en">
                                        Nombre (EN) <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="name_en"
                                        value={data.name_en}
                                        onChange={(e) => setData('name_en', e.target.value)}
                                        placeholder="Ej. Revival Conference 2026"
                                        className={errors.name_en ? 'border-red-500' : ''}
                                    />
                                    {errors.name_en && <p className="text-red-500 text-sm">{errors.name_en}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="slug">
                                    Slug <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="slug"
                                    value={data.slug}
                                    onChange={(e) => setData('slug', e.target.value)}
                                    placeholder="conferencia-de-avivamiento-2026"
                                    className={`font-mono text-sm ${errors.slug ? 'border-red-500' : ''}`}
                                />
                                {errors.slug ? (
                                    <p className="text-red-500 text-sm">{errors.slug}</p>
                                ) : (
                                    <p className="text-xs text-gray-500">
                                        Se genera automáticamente desde el nombre en español. Puedes editarlo manualmente.
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* Sección: Detalles del evento */}
                        <section className="space-y-6 border-t pt-8">
                            <header>
                                <h2 className="text-lg font-semibold text-gray-900">Detalles</h2>
                                <p className="text-sm text-gray-500">Categoría, fechas, ubicación e imagen.</p>
                            </header>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="category">
                                        Categoría <span className="text-red-500">*</span>
                                    </Label>
                                    <select
                                        id="category"
                                        value={data.category}
                                        onChange={(e) => setData('category', e.target.value)}
                                        className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                            errors.category ? 'border-red-500' : 'border-input'
                                        }`}
                                    >
                                        {categories.map((c) => (
                                            <option key={c} value={c}>
                                                {categoryLabels[c] ?? c}
                                            </option>
                                        ))}
                                    </select>
                                    {data.category && (
                                        <span
                                            className={cn(
                                                'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold',
                                                categoryColors[data.category] ?? 'bg-gray-100 text-gray-600',
                                            )}
                                        >
                                            Vista previa: {categoryLabels[data.category] ?? data.category}
                                        </span>
                                    )}
                                    {errors.category && <p className="text-red-500 text-sm">{errors.category}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="location">
                                        Ubicación <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="location"
                                        value={data.location}
                                        onChange={(e) => setData('location', e.target.value)}
                                        placeholder="Ej. Templo principal BPB"
                                        className={errors.location ? 'border-red-500' : ''}
                                    />
                                    {errors.location && <p className="text-red-500 text-sm">{errors.location}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="starts_at">
                                        Fecha y hora de inicio <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="starts_at"
                                        type="datetime-local"
                                        value={toLocalDateTimeInput(data.starts_at)}
                                        onChange={(e) => setData('starts_at', e.target.value)}
                                        className={errors.starts_at ? 'border-red-500' : ''}
                                    />
                                    {errors.starts_at && <p className="text-red-500 text-sm">{errors.starts_at}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="ends_at">Fecha y hora de fin</Label>
                                    <Input
                                        id="ends_at"
                                        type="datetime-local"
                                        value={toLocalDateTimeInput(data.ends_at)}
                                        onChange={(e) => setData('ends_at', e.target.value)}
                                        className={errors.ends_at ? 'border-red-500' : ''}
                                    />
                                    {errors.ends_at ? (
                                        <p className="text-red-500 text-sm">{errors.ends_at}</p>
                                    ) : (
                                        <p className="text-xs text-gray-500">Opcional. Debe ser igual o posterior al inicio.</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="image">Imagen del evento</Label>
                                <Input
                                    id="image"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className={errors.image ? 'border-red-500' : ''}
                                />
                                {errors.image && <p className="text-red-500 text-sm">{errors.image}</p>}
                                {imagePreview && (
                                    <div className="mt-3">
                                        <p className="text-xs text-gray-500 mb-2 flex items-center gap-1.5">
                                            <ImageIcon className="h-3.5 w-3.5" /> Vista previa
                                        </p>
                                        <img
                                            src={imagePreview}
                                            alt="Vista previa"
                                            className="rounded-lg max-h-56 w-auto border border-gray-200"
                                        />
                                    </div>
                                )}
                                <p className="text-xs text-gray-500">Formatos permitidos: JPG, PNG, WEBP, GIF, SVG. Tamaño máximo 5MB.</p>
                            </div>
                        </section>

                        {/* Sección: Contenido bilingüe */}
                        <section className="space-y-6 border-t pt-8">
                            <header>
                                <h2 className="text-lg font-semibold text-gray-900">Contenido</h2>
                                <p className="text-sm text-gray-500">Extractos, descripciones, agenda y oradores (ambos idiomas).</p>
                            </header>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="excerpt_es">Extracto (ES)</Label>
                                        <span
                                            className={cn(
                                                'text-xs',
                                                data.excerpt_es.length > 500 ? 'text-red-500' : 'text-gray-400',
                                            )}
                                        >
                                            {data.excerpt_es.length}/500
                                        </span>
                                    </div>
                                    <Textarea
                                        id="excerpt_es"
                                        value={data.excerpt_es}
                                        onChange={(e) => setData('excerpt_es', e.target.value.slice(0, 500))}
                                        placeholder="Resumen corto que aparece en listados."
                                        rows={3}
                                        className={errors.excerpt_es ? 'border-red-500' : ''}
                                    />
                                    {errors.excerpt_es && <p className="text-red-500 text-sm">{errors.excerpt_es}</p>}
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="excerpt_en">Extracto (EN)</Label>
                                        <span
                                            className={cn(
                                                'text-xs',
                                                data.excerpt_en.length > 500 ? 'text-red-500' : 'text-gray-400',
                                            )}
                                        >
                                            {data.excerpt_en.length}/500
                                        </span>
                                    </div>
                                    <Textarea
                                        id="excerpt_en"
                                        value={data.excerpt_en}
                                        onChange={(e) => setData('excerpt_en', e.target.value.slice(0, 500))}
                                        placeholder="Short summary shown in listings."
                                        rows={3}
                                        className={errors.excerpt_en ? 'border-red-500' : ''}
                                    />
                                    {errors.excerpt_en && <p className="text-red-500 text-sm">{errors.excerpt_en}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description_es">Descripción (ES)</Label>
                                    <Textarea
                                        id="description_es"
                                        value={data.description_es}
                                        onChange={(e) => setData('description_es', e.target.value)}
                                        rows={4}
                                        className={errors.description_es ? 'border-red-500' : ''}
                                    />
                                    {errors.description_es && <p className="text-red-500 text-sm">{errors.description_es}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description_en">Descripción (EN)</Label>
                                    <Textarea
                                        id="description_en"
                                        value={data.description_en}
                                        onChange={(e) => setData('description_en', e.target.value)}
                                        rows={4}
                                        className={errors.description_en ? 'border-red-500' : ''}
                                    />
                                    {errors.description_en && <p className="text-red-500 text-sm">{errors.description_en}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="agenda_es">Agenda (ES)</Label>
                                    <Textarea
                                        id="agenda_es"
                                        value={data.agenda_es}
                                        onChange={(e) => setData('agenda_es', e.target.value)}
                                        rows={4}
                                        className={errors.agenda_es ? 'border-red-500' : ''}
                                    />
                                    {errors.agenda_es && <p className="text-red-500 text-sm">{errors.agenda_es}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="agenda_en">Agenda (EN)</Label>
                                    <Textarea
                                        id="agenda_en"
                                        value={data.agenda_en}
                                        onChange={(e) => setData('agenda_en', e.target.value)}
                                        rows={4}
                                        className={errors.agenda_en ? 'border-red-500' : ''}
                                    />
                                    {errors.agenda_en && <p className="text-red-500 text-sm">{errors.agenda_en}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="speakers_es">Oradores (ES)</Label>
                                    <Input
                                        id="speakers_es"
                                        value={data.speakers_es}
                                        onChange={(e) => setData('speakers_es', e.target.value)}
                                        placeholder="Nombres separados por coma"
                                        className={errors.speakers_es ? 'border-red-500' : ''}
                                    />
                                    {errors.speakers_es && <p className="text-red-500 text-sm">{errors.speakers_es}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="speakers_en">Speakers (EN)</Label>
                                    <Input
                                        id="speakers_en"
                                        value={data.speakers_en}
                                        onChange={(e) => setData('speakers_en', e.target.value)}
                                        placeholder="Comma-separated names"
                                        className={errors.speakers_en ? 'border-red-500' : ''}
                                    />
                                    {errors.speakers_en && <p className="text-red-500 text-sm">{errors.speakers_en}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Sección: Ministerios */}
                        <section className="space-y-6 border-t pt-8">
                            <header>
                                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                    <Users className="h-4 w-4 text-blue-500" />
                                    Ministerios participantes
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Marca los ministerios que colaboran en este evento. (Selector avanzado se añadirá en WU3c.)
                                </p>
                            </header>

                            {sortedMinisterios.length === 0 ? (
                                <p className="text-sm text-gray-400 italic">No hay ministerios registrados.</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {sortedMinisterios.map((m) => {
                                        const checked = data.ministerios.includes(m.id);
                                        return (
                                            <label
                                                key={m.id}
                                                htmlFor={`min-${m.id}`}
                                                className={cn(
                                                    'flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors',
                                                    checked
                                                        ? 'border-blue-300 bg-blue-50'
                                                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50',
                                                )}
                                            >
                                                <Checkbox
                                                    id={`min-${m.id}`}
                                                    checked={checked}
                                                    onCheckedChange={(c) => toggleMinisterio(m.id, c === true)}
                                                />
                                                <span className="text-sm font-medium text-gray-800">{m.nombre}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            )}
                            {errors.ministerios && <p className="text-red-500 text-sm">{errors.ministerios}</p>}
                        </section>

                        {/* Sección: Opciones */}
                        <section className="space-y-4 border-t pt-8">
                            <label htmlFor="is_featured" className="flex items-center gap-3 cursor-pointer">
                                <Checkbox
                                    id="is_featured"
                                    checked={data.is_featured}
                                    onCheckedChange={(c) => setData('is_featured', c === true)}
                                />
                                <span className="text-sm font-medium text-gray-800 inline-flex items-center gap-1.5">
                                    <Star className="h-4 w-4 text-amber-500" />
                                    Marcar como evento destacado
                                </span>
                            </label>
                        </section>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.eventos.index')}>
                                <Button type="button" variant="outline" className="h-12 px-6">
                                    Cancelar
                                </Button>
                            </Link>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-12 px-8 flex items-center gap-2"
                            >
                                {processing ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Save className="h-5 w-5" />
                                )}
                                Guardar Evento
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
