import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

interface Nivel {
    id: number;
    name_es: string;
    name_en: string;
    slug: string;
    order: number;
    color_token: string;
    icon_name: string;
    tagline_es: string;
    tagline_en: string;
    description_es: string;
    description_en: string;
    objectives_es: string | null;
    objectives_en: string | null;
    duration_weeks: number;
}

export default function Edit({ nivel }: { nivel: Nivel }) {
    const { data, setData, put, processing, errors } = useForm({
        name_es: nivel.name_es,
        name_en: nivel.name_en,
        slug: nivel.slug,
        order: String(nivel.order),
        color_token: nivel.color_token,
        icon_name: nivel.icon_name,
        tagline_es: nivel.tagline_es,
        tagline_en: nivel.tagline_en,
        description_es: nivel.description_es,
        description_en: nivel.description_en,
        objectives_es: nivel.objectives_es ?? '',
        objectives_en: nivel.objectives_en ?? '',
        duration_weeks: String(nivel.duration_weeks),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('gestor.niveles.update', nivel.id));
    };

    return (
        <GestorLayout>
            <Head title={`Editar ${nivel.name_es} - Gestor BPB`} />

            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.niveles.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Editar Nivel AFI</h1>
                        <p className="text-sm text-gray-500">
                            Actualizando <span className="font-medium">{nivel.name_es}</span>
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name_es">Nombre (ES) <span className="text-red-500">*</span></Label>
                                <Input id="name_es" value={data.name_es} onChange={(e) => setData('name_es', e.target.value)} className={errors.name_es ? 'border-red-500' : ''} />
                                {errors.name_es && <p className="text-red-500 text-sm">{errors.name_es}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="name_en">Nombre (EN) <span className="text-red-500">*</span></Label>
                                <Input id="name_en" value={data.name_en} onChange={(e) => setData('name_en', e.target.value)} className={errors.name_en ? 'border-red-500' : ''} />
                                {errors.name_en && <p className="text-red-500 text-sm">{errors.name_en}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="slug">Slug <span className="text-red-500">*</span></Label>
                                <Input id="slug" value={data.slug} onChange={(e) => setData('slug', e.target.value)} className={errors.slug ? 'border-red-500' : ''} />
                                {errors.slug && <p className="text-red-500 text-sm">{errors.slug}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="order">Orden <span className="text-red-500">*</span></Label>
                                <Input id="order" type="number" min="0" value={data.order} onChange={(e) => setData('order', e.target.value)} className={errors.order ? 'border-red-500' : ''} />
                                {errors.order && <p className="text-red-500 text-sm">{errors.order}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="duration_weeks">Duración (semanas)</Label>
                                <Input id="duration_weeks" type="number" min="1" value={data.duration_weeks} onChange={(e) => setData('duration_weeks', e.target.value)} className={errors.duration_weeks ? 'border-red-500' : ''} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="color_token">Color <span className="text-red-500">*</span></Label>
                                <select id="color_token" value={data.color_token} onChange={(e) => setData('color_token', e.target.value)} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm border-input">
                                    <option value="green">Verde</option>
                                    <option value="yellow">Amarillo</option>
                                    <option value="black">Negro</option>
                                </select>
                                {errors.color_token && <p className="text-red-500 text-sm">{errors.color_token}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="icon_name">Icono (Lucide) <span className="text-red-500">*</span></Label>
                                <Input id="icon_name" value={data.icon_name} onChange={(e) => setData('icon_name', e.target.value)} className={errors.icon_name ? 'border-red-500' : ''} />
                                {errors.icon_name && <p className="text-red-500 text-sm">{errors.icon_name}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="tagline_es">Tagline (ES) <span className="text-red-500">*</span></Label>
                                <Input id="tagline_es" value={data.tagline_es} onChange={(e) => setData('tagline_es', e.target.value)} className={errors.tagline_es ? 'border-red-500' : ''} />
                                {errors.tagline_es && <p className="text-red-500 text-sm">{errors.tagline_es}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tagline_en">Tagline (EN) <span className="text-red-500">*</span></Label>
                                <Input id="tagline_en" value={data.tagline_en} onChange={(e) => setData('tagline_en', e.target.value)} className={errors.tagline_en ? 'border-red-500' : ''} />
                                {errors.tagline_en && <p className="text-red-500 text-sm">{errors.tagline_en}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description_es">Descripción (ES) <span className="text-red-500">*</span></Label>
                            <textarea id="description_es" value={data.description_es} onChange={(e) => setData('description_es', e.target.value)} rows={3} className="flex w-full rounded-md border bg-background px-3 py-2 text-sm border-input" />
                            {errors.description_es && <p className="text-red-500 text-sm">{errors.description_es}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description_en">Descripción (EN) <span className="text-red-500">*</span></Label>
                            <textarea id="description_en" value={data.description_en} onChange={(e) => setData('description_en', e.target.value)} rows={3} className="flex w-full rounded-md border bg-background px-3 py-2 text-sm border-input" />
                            {errors.description_en && <p className="text-red-500 text-sm">{errors.description_en}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="objectives_es">Objetivos (ES, opcional)</Label>
                            <textarea id="objectives_es" value={data.objectives_es} onChange={(e) => setData('objectives_es', e.target.value)} rows={2} className="flex w-full rounded-md border bg-background px-3 py-2 text-sm border-input" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="objectives_en">Objetivos (EN, opcional)</Label>
                            <textarea id="objectives_en" value={data.objectives_en} onChange={(e) => setData('objectives_en', e.target.value)} rows={2} className="flex w-full rounded-md border bg-background px-3 py-2 text-sm border-input" />
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.niveles.index')}>
                                <Button type="button" variant="outline" className="h-12 px-6">Cancelar</Button>
                            </Link>
                            <Button type="submit" disabled={processing} className="h-12 px-8 flex items-center gap-2">
                                {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                                Actualizar Nivel
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
