import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import MemberSelector, { PersonaLite, SelectedMember } from './Partials/MemberSelector';

interface CreateProps {
    personas: PersonaLite[];
}

export default function Create({ personas }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm<{
        nombre: string;
        miembros: SelectedMember[];
    }>({
        nombre: '',
        miembros: [],
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        // Transform the shape from {persona_id, rol, nombres, apellidos} into
        // what the controller expects: {persona_id, rol}[]. Extra fields are
        // sent but ignored by the validator (whitelisted by `miembros.*`).
        const payload = {
            nombre: data.nombre,
            miembros: data.miembros.map((m) => ({
                persona_id: m.persona_id,
                rol: m.rol,
            })),
        };
        post(route('gestor.familias.store'), {
            data: payload,
        });
    };

    return (
        <GestorLayout>
            <Head title="Nueva Familia - Gestor BPB" />

            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.familias.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Nueva Familia</h1>
                        <p className="text-sm text-gray-500">
                            Crea un núcleo familiar y asigna sus miembros.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-8">
                        {/* Nombre */}
                        <div className="space-y-2">
                            <Label htmlFor="nombre">
                                Nombre de la familia <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="nombre"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                placeholder="Ej. Familia Pérez Gómez"
                                className={errors.nombre ? 'border-red-500' : ''}
                            />
                            {errors.nombre && <p className="text-red-500 text-sm">{errors.nombre}</p>}
                        </div>

                        {/* Miembros */}
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-1">Miembros</h3>
                            <p className="text-sm text-gray-500 mb-4">
                                Selecciona las personas que forman parte de esta familia y asigna un rol a cada una.
                            </p>
                            <MemberSelector
                                availablePersonas={personas}
                                selectedMembers={data.miembros}
                                onChange={(next) => setData('miembros', next)}
                                errors={errors as Record<string, string>}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.familias.index')}>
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
                                Guardar Familia
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
