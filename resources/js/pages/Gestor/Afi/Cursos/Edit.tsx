import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

interface Level {
    id: number;
    name_es: string;
    name_en: string;
}

interface Profesor {
    id: number;
    nombres: string;
    apellidos: string;
}

interface Curso {
    id: number;
    name_es: string;
    name_en: string;
    summary_es: string | null;
    summary_en: string | null;
    order: number;
    duration_hours: number | null;
    afi_level_id: number | null;
    profesor_id: number | null;
}

export default function Edit({ curso, levels, profesores }: { curso: Curso; levels: Level[]; profesores: Profesor[] }) {
    const { data, setData, put, processing, errors } = useForm<{
        name_es: string;
        name_en: string;
        summary_es: string;
        summary_en: string;
        order: string;
        duration_hours: string;
        afi_level_id: string;
        profesor_id: string;
    }>({
        name_es: curso.name_es,
        name_en: curso.name_en,
        summary_es: curso.summary_es ?? '',
        summary_en: curso.summary_en ?? '',
        order: curso.order != null ? String(curso.order) : '',
        duration_hours: curso.duration_hours != null ? String(curso.duration_hours) : '',
        afi_level_id: curso.afi_level_id != null ? String(curso.afi_level_id) : '',
        profesor_id: curso.profesor_id != null ? String(curso.profesor_id) : '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('gestor.cursos.update', curso.id));
    };

    return (
        <GestorLayout>
            <Head title={`Editar ${curso.name_es} - Gestor BPB`} />

            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.cursos.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Editar Curso</h1>
                        <p className="text-sm text-gray-500">
                            Actualizando <span className="font-medium">{curso.name_es}</span>
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name_es">
                                    Nombre (ES) <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="name_es"
                                    value={data.name_es}
                                    onChange={(e) => setData('name_es', e.target.value)}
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
                                    className={errors.name_en ? 'border-red-500' : ''}
                                />
                                {errors.name_en && <p className="text-red-500 text-sm">{errors.name_en}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="afi_level_id">Nivel AFI</Label>
                            <select
                                id="afi_level_id"
                                value={data.afi_level_id}
                                onChange={(e) => setData('afi_level_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.afi_level_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
                                <option value="">Sin nivel</option>
                                {levels.map((l) => (
                                    <option key={l.id} value={l.id}>{l.name_es}</option>
                                ))}
                            </select>
                            {errors.afi_level_id && <p className="text-red-500 text-sm">{errors.afi_level_id}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="profesor_id">Profesor</Label>
                            <select
                                id="profesor_id"
                                value={data.profesor_id}
                                onChange={(e) => setData('profesor_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.profesor_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
                                <option value="">Sin profesor asignado</option>
                                {profesores.map((p) => (
                                    <option key={p.id} value={p.id}>{p.nombres} {p.apellidos}</option>
                                ))}
                            </select>
                            {errors.profesor_id && <p className="text-red-500 text-sm">{errors.profesor_id}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="order">Orden</Label>
                                <Input
                                    id="order"
                                    type="number"
                                    min="0"
                                    value={data.order}
                                    onChange={(e) => setData('order', e.target.value)}
                                    className={errors.order ? 'border-red-500' : ''}
                                />
                                {errors.order && <p className="text-red-500 text-sm">{errors.order}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="duration_hours">Duración (horas)</Label>
                                <Input
                                    id="duration_hours"
                                    type="number"
                                    min="1"
                                    value={data.duration_hours}
                                    onChange={(e) => setData('duration_hours', e.target.value)}
                                    className={errors.duration_hours ? 'border-red-500' : ''}
                                />
                                {errors.duration_hours && <p className="text-red-500 text-sm">{errors.duration_hours}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="summary_es">Resumen (ES)</Label>
                            <textarea
                                id="summary_es"
                                value={data.summary_es}
                                onChange={(e) => setData('summary_es', e.target.value)}
                                rows={4}
                                className="flex w-full rounded-md border bg-background px-3 py-2 text-sm border-input"
                            />
                            {errors.summary_es && <p className="text-red-500 text-sm">{errors.summary_es}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="summary_en">Resumen (EN)</Label>
                            <textarea
                                id="summary_en"
                                value={data.summary_en}
                                onChange={(e) => setData('summary_en', e.target.value)}
                                rows={4}
                                className="flex w-full rounded-md border bg-background px-3 py-2 text-sm border-input"
                            />
                            {errors.summary_en && <p className="text-red-500 text-sm">{errors.summary_en}</p>}
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.cursos.index')}>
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
                                Actualizar Curso
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
