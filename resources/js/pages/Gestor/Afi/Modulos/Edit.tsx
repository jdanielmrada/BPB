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

interface Modulo {
    id: number;
    nombre: string;
    descripcion: string | null;
    afi_level_id: number;
    profesor_id: number | null;
}

export default function Edit({ modulo, levels, profesores }: { modulo: Modulo; levels: Level[]; profesores: Profesor[] }) {
    const { data, setData, put, processing, errors } = useForm({
        nombre: modulo.nombre,
        descripcion: modulo.descripcion ?? '',
        afi_level_id: String(modulo.afi_level_id),
        profesor_id: modulo.profesor_id != null ? String(modulo.profesor_id) : '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('gestor.modulos.update', modulo.id));
    };

    return (
        <GestorLayout>
            <Head title={`Editar ${modulo.nombre} - Gestor BPB`} />

            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.modulos.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Editar Módulo</h1>
                        <p className="text-sm text-gray-500">
                            Actualizando <span className="font-medium">{modulo.nombre}</span>
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="afi_level_id">Nivel AFI <span className="text-red-500">*</span></Label>
                            <select
                                id="afi_level_id"
                                value={data.afi_level_id}
                                onChange={(e) => setData('afi_level_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.afi_level_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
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

                        <div className="space-y-2">
                            <Label htmlFor="nombre">Nombre <span className="text-red-500">*</span></Label>
                            <Input
                                id="nombre"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                className={errors.nombre ? 'border-red-500' : ''}
                            />
                            {errors.nombre && <p className="text-red-500 text-sm">{errors.nombre}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="descripcion">Descripción</Label>
                            <textarea
                                id="descripcion"
                                value={data.descripcion}
                                onChange={(e) => setData('descripcion', e.target.value)}
                                rows={4}
                                className="flex w-full rounded-md border bg-background px-3 py-2 text-sm border-input"
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.modulos.index')}>
                                <Button type="button" variant="outline" className="h-12 px-6">Cancelar</Button>
                            </Link>
                            <Button type="submit" disabled={processing} className="h-12 px-8 flex items-center gap-2">
                                {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                                Actualizar Módulo
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
