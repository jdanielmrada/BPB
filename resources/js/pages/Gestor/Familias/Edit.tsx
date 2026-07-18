import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import MemberSelector, { PersonaLite, SelectedMember } from './Partials/MemberSelector';

interface FamiliaEdit {
    id: number;
    nombre: string;
    personas: {
        id: number;
        nombres: string;
        apellidos: string;
        pivot: { rol: string };
    }[];
}

interface EditProps {
    familia: FamiliaEdit;
    personas: PersonaLite[];
}

export default function Edit({ familia, personas }: EditProps) {
    const initialMiembros: SelectedMember[] = (familia.personas || []).map((p) => ({
        persona_id: p.id,
        nombres: p.nombres,
        apellidos: p.apellidos,
        rol: p.pivot.rol,
    }));

    const { data, setData, put, processing, errors } = useForm<{
        nombre: string;
        miembros: SelectedMember[];
    }>({
        nombre: familia.nombre || '',
        miembros: initialMiembros,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            nombre: data.nombre,
            miembros: data.miembros.map((m) => ({
                persona_id: m.persona_id,
                rol: m.rol,
            })),
        };
        put(route('gestor.familias.update', familia.id), {
            data: payload,
        });
    };

    return (
        <GestorLayout>
            <Head title={`Editar ${familia.nombre} - Gestor BPB`} />

            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.familias.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Editar Familia</h1>
                        <p className="text-sm text-gray-500">
                            Actualizando <span className="font-medium">{familia.nombre}</span>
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
                                Agrega, quita o cambia el rol de los miembros.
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
                                Actualizar Familia
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
