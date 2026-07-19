import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2, BookOpen } from 'lucide-react';

interface CursoLite {
    id: number;
    name_es: string;
}

interface ProfesorLite {
    id: number;
    nombres: string;
    apellidos: string;
}

interface Edicion {
    id: number;
    fecha_inicio: string;
    fecha_fin: string | null;
    profesor_id: number | null;
    ubicacion: string | null;
    capacidad_maxima: number | null;
    estado: string;
}

export default function Edit({
    curso,
    edicion,
    profesores,
}: {
    curso: CursoLite;
    edicion: Edicion;
    profesores: ProfesorLite[];
}) {
    const { data, setData, put, processing, errors } = useForm<{
        fecha_inicio: string;
        fecha_fin: string;
        profesor_id: string;
        ubicacion: string;
        capacidad_maxima: string;
        estado: string;
    }>({
        fecha_inicio: edicion.fecha_inicio,
        fecha_fin: edicion.fecha_fin ?? '',
        profesor_id: edicion.profesor_id != null ? String(edicion.profesor_id) : '',
        ubicacion: edicion.ubicacion ?? '',
        capacidad_maxima:
            edicion.capacidad_maxima != null ? String(edicion.capacidad_maxima) : '',
        estado: edicion.estado || 'activo',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(
            route('gestor.cursos.ediciones.update', {
                curso: curso.id,
                edicion: edicion.id,
            })
        );
    };

    return (
        <GestorLayout>
            <Head title={`Editar Edición - ${curso.name_es} - Gestor BPB`} />

            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.cursos.show', curso.id)}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 flex-wrap">
                            <BookOpen className="h-5 w-5 text-blue-600" />
                            Editar Edición — <span className="text-blue-700">{curso.name_es}</span>
                        </h1>
                        <p className="text-sm text-gray-500">
                            Actualizando la edición con inicio {edicion.fecha_inicio}.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            <div className="space-y-2">
                                <Label htmlFor="fecha_fin">Fecha de fin (opcional)</Label>
                                <Input
                                    id="fecha_fin"
                                    type="date"
                                    value={data.fecha_fin}
                                    onChange={(e) => setData('fecha_fin', e.target.value)}
                                    className={errors.fecha_fin ? 'border-red-500' : ''}
                                />
                                {errors.fecha_fin && (
                                    <p className="text-red-500 text-sm">{errors.fecha_fin}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="profesor_id">
                                Profesor <span className="text-red-500">*</span>
                            </Label>
                            <select
                                id="profesor_id"
                                value={data.profesor_id}
                                onChange={(e) => setData('profesor_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.profesor_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
                                <option value="">Selecciona un profesor</option>
                                {profesores.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombres} {p.apellidos}
                                    </option>
                                ))}
                            </select>
                            {errors.profesor_id && (
                                <p className="text-red-500 text-sm">{errors.profesor_id}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="ubicacion">Ubicación (opcional)</Label>
                                <Input
                                    id="ubicacion"
                                    value={data.ubicacion}
                                    onChange={(e) => setData('ubicacion', e.target.value)}
                                    placeholder="Ej. Salón Principal"
                                    className={errors.ubicacion ? 'border-red-500' : ''}
                                />
                                {errors.ubicacion && (
                                    <p className="text-red-500 text-sm">{errors.ubicacion}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="capacidad_maxima">Capacidad máxima (opcional)</Label>
                                <Input
                                    id="capacidad_maxima"
                                    type="number"
                                    min="1"
                                    value={data.capacidad_maxima}
                                    onChange={(e) => setData('capacidad_maxima', e.target.value)}
                                    placeholder="Ej. 30"
                                    className={errors.capacidad_maxima ? 'border-red-500' : ''}
                                />
                                {errors.capacidad_maxima && (
                                    <p className="text-red-500 text-sm">{errors.capacidad_maxima}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="estado">Estado</Label>
                            <select
                                id="estado"
                                value={data.estado}
                                onChange={(e) => setData('estado', e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="activo">Activo</option>
                                <option value="inactivo">Inactivo</option>
                            </select>
                            {errors.estado && <p className="text-red-500 text-sm">{errors.estado}</p>}
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.cursos.show', curso.id)}>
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
                                Actualizar Edición
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
