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

interface PersonaLite {
    id: number;
    nombres: string;
    apellidos: string;
}

export default function Create({ levels, personas }: { levels: Level[]; personas: PersonaLite[] }) {
    const { data, setData, post, processing, errors } = useForm<{
        nombre: string;
        afi_level_id: string;
        fecha_inicio: string;
        profesor_id: string;
        seccion: string;
    }>({
        nombre: '',
        afi_level_id: '',
        fecha_inicio: '',
        profesor_id: '',
        seccion: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('gestor.cohortes.store'));
    };

    return (
        <GestorLayout>
            <Head title="Nueva Cohorte AFI - Gestor BPB" />

            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.cohortes.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Nueva Cohorte AFI</h1>
                        <p className="text-sm text-gray-500">
                            Crea una nueva cohorte para la academia.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="nombre">
                                Nombre <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="nombre"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                placeholder="Ej. Cohorte Afírmate 2026-I"
                                className={errors.nombre ? 'border-red-500' : ''}
                            />
                            {errors.nombre && <p className="text-red-500 text-sm">{errors.nombre}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="afi_level_id">
                                Nivel AFI <span className="text-red-500">*</span>
                            </Label>
                            <select
                                id="afi_level_id"
                                value={data.afi_level_id}
                                onChange={(e) => setData('afi_level_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.afi_level_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
                                <option value="">Selecciona un nivel</option>
                                {levels.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.name_es}
                                    </option>
                                ))}
                            </select>
                            {errors.afi_level_id && <p className="text-red-500 text-sm">{errors.afi_level_id}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="fecha_inicio">
                                Fecha de inicio <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="fecha_inicio"
                                type="date"
                                value={data.fecha_inicio}
                                onChange={(e) => setData('fecha_inicio', e.target.value)}
                                className={errors.fecha_inicio ? 'border-red-500' : ''}
                            />
                            {errors.fecha_inicio && (
                                <p className="text-red-500 text-sm">{errors.fecha_inicio}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="profesor_id">Profesor (opcional)</Label>
                                <select
                                    id="profesor_id"
                                    value={data.profesor_id}
                                    onChange={(e) => setData('profesor_id', e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">Sin profesor asignado</option>
                                    {personas.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nombres} {p.apellidos}
                                        </option>
                                    ))}
                                </select>
                                {errors.profesor_id && <p className="text-red-500 text-sm">{errors.profesor_id}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="seccion">Sección (opcional)</Label>
                                <Input
                                    id="seccion"
                                    value={data.seccion}
                                    onChange={(e) => setData('seccion', e.target.value)}
                                    placeholder="Ej. A, B, Matutina"
                                    maxLength={10}
                                    className={errors.seccion ? 'border-red-500' : ''}
                                />
                                {errors.seccion && <p className="text-red-500 text-sm">{errors.seccion}</p>}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.cohortes.index')}>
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
                                Guardar Cohorte
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
