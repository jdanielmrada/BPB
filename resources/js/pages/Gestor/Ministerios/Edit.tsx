import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, Loader2, Church } from 'lucide-react';
import ServidorSelector, { PersonaLite, SelectedServidor } from './Partials/ServidorSelector';

interface MinisterioEdit {
    id: number;
    nombre: string;
    descripcion: string | null;
    lider_id: number | null;
    servidores: {
        id: number;
        nombres: string;
        apellidos: string;
        pivot: { rol: string };
    }[];
}

interface EditProps {
    ministerio: MinisterioEdit;
    personas: PersonaLite[];
}

export default function Edit({ ministerio, personas }: EditProps) {
    const initialServidores: SelectedServidor[] = (ministerio.servidores || []).map((p) => ({
        persona_id: p.id,
        nombres: p.nombres,
        apellidos: p.apellidos,
        rol: p.pivot.rol,
    }));

    const { data, setData, put, processing, errors } = useForm<{
        nombre: string;
        descripcion: string;
        lider_id: string;
        servidores: SelectedServidor[];
    }>({
        nombre: ministerio.nombre || '',
        descripcion: ministerio.descripcion || '',
        lider_id: ministerio.lider_id ? String(ministerio.lider_id) : '',
        servidores: initialServidores,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            nombre: data.nombre,
            descripcion: data.descripcion || null,
            lider_id: data.lider_id || null,
            servidores: data.servidores.map((s) => ({
                persona_id: s.persona_id,
                rol: s.rol,
            })),
        };
        put(route('gestor.ministerios.update', ministerio.id), { data: payload });
    };

    return (
        <GestorLayout>
            <Head title={`Editar ${ministerio.nombre} - Gestor BPB`} />

            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.ministerios.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <Church className="h-6 w-6 text-blue-600" />
                            Editar Ministerio
                        </h1>
                        <p className="text-sm text-gray-500">
                            Actualizando <span className="font-medium">{ministerio.nombre}</span>
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-8">
                        {/* Nombre */}
                        <div className="space-y-2">
                            <Label htmlFor="nombre">
                                Nombre del ministerio <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="nombre"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                placeholder="Ej. Alabanza y Adoración"
                                className={errors.nombre ? 'border-red-500' : ''}
                            />
                            {errors.nombre && <p className="text-red-500 text-sm">{errors.nombre}</p>}
                        </div>

                        {/* Descripción */}
                        <div className="space-y-2">
                            <Label htmlFor="descripcion">Descripción</Label>
                            <Textarea
                                id="descripcion"
                                value={data.descripcion}
                                onChange={(e) => setData('descripcion', e.target.value)}
                                placeholder="Describe brevemente el propósito del ministerio."
                                rows={3}
                                className={errors.descripcion ? 'border-red-500' : ''}
                            />
                            {errors.descripcion && <p className="text-red-500 text-sm">{errors.descripcion}</p>}
                        </div>

                        {/* Administrador */}
                        <div className="space-y-2">
                            <Label htmlFor="lider_id">Administrador (opcional)</Label>
                            <select
                                id="lider_id"
                                value={data.lider_id}
                                onChange={(e) => setData('lider_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.lider_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
                                <option value="">Sin administrador asignado</option>
                                {personas.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombres} {p.apellidos}
                                    </option>
                                ))}
                            </select>
                            {errors.lider_id && <p className="text-red-500 text-sm">{errors.lider_id}</p>}
                            <p className="text-xs text-gray-500">
                                El administrador se asigna automáticamente desde la lista de miembros con rol "Administrador".
                            </p>
                        </div>

                        {/* Miembros */}
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-1">Miembros</h3>
                            <p className="text-sm text-gray-500 mb-4">
                                Agrega, quita o cambia el rol de los miembros.
                            </p>
                            <ServidorSelector
                                availablePersonas={personas}
                                selectedServidores={data.servidores}
                                onChange={(next) => setData('servidores', next)}
                                liderId={data.lider_id ? Number(data.lider_id) : null}
                                errors={errors as Record<string, string>}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.ministerios.index')}>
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
                                Actualizar Ministerio
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
