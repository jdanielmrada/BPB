import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

interface StudentOption {
    id: number;
    label: string;
}

interface CohorteLite {
    id: number;
    nombre: string;
}

export default function Create({
    students,
    cohortes,
}: {
    students: StudentOption[];
    cohortes: CohorteLite[];
}) {
    const { data, setData, post, processing, errors } = useForm<{
        afi_student_id: string;
        calificacion: string;
        estado: string;
        retroalimentacion: string;
        url_archivo: string;
    }>({
        afi_student_id: '',
        calificacion: '',
        estado: 'pendiente',
        retroalimentacion: '',
        url_archivo: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('gestor.proyectos.store'));
    };

    return (
        <GestorLayout>
            <Head title="Nueva Evaluación - Gestor BPB" />

            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.proyectos.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Nueva Evaluación</h1>
                        <p className="text-sm text-gray-500">
                            Registra la calificación de un proyecto AFI.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="afi_student_id">
                                Estudiante AFI <span className="text-red-500">*</span>
                            </Label>
                            <select
                                id="afi_student_id"
                                value={data.afi_student_id}
                                onChange={(e) => setData('afi_student_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.afi_student_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
                                <option value="">Selecciona un estudiante</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.label}
                                    </option>
                                ))}
                            </select>
                            {errors.afi_student_id && (
                                <p className="text-red-500 text-sm">{errors.afi_student_id}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="calificacion">Calificación (0-100)</Label>
                                <Input
                                    id="calificacion"
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={data.calificacion}
                                    onChange={(e) => setData('calificacion', e.target.value)}
                                    className={errors.calificacion ? 'border-red-500' : ''}
                                />
                                {errors.calificacion && (
                                    <p className="text-red-500 text-sm">{errors.calificacion}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="estado">
                                    Estado <span className="text-red-500">*</span>
                                </Label>
                                <select
                                    id="estado"
                                    value={data.estado}
                                    onChange={(e) => setData('estado', e.target.value)}
                                    className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                        errors.estado ? 'border-red-500' : 'border-input'
                                    }`}
                                >
                                    <option value="pendiente">Pendiente</option>
                                    <option value="aprobado">Aprobado</option>
                                    <option value="reprobado">Reprobado</option>
                                </select>
                                {errors.estado && (
                                    <p className="text-red-500 text-sm">{errors.estado}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="retroalimentacion">
                                Retroalimentación <span className="text-red-500">*</span>
                            </Label>
                            <textarea
                                id="retroalimentacion"
                                value={data.retroalimentacion}
                                onChange={(e) => setData('retroalimentacion', e.target.value)}
                                rows={4}
                                className={`flex w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.retroalimentacion ? 'border-red-500' : 'border-input'
                                }`}
                                placeholder="Comentarios para el estudiante..."
                            />
                            {errors.retroalimentacion && (
                                <p className="text-red-500 text-sm">{errors.retroalimentacion}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="url_archivo">URL del archivo (opcional)</Label>
                            <Input
                                id="url_archivo"
                                type="url"
                                value={data.url_archivo}
                                onChange={(e) => setData('url_archivo', e.target.value)}
                                placeholder="https://..."
                                className={errors.url_archivo ? 'border-red-500' : ''}
                            />
                            {errors.url_archivo && (
                                <p className="text-red-500 text-sm">{errors.url_archivo}</p>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.proyectos.index')}>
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
                                Guardar Evaluación
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
