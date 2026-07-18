import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import PersonaForm from './Partials/PersonaForm';

export default function Edit({ persona, pastores }: any) {
    const { data, setData, put, processing, errors } = useForm({
        nombres: persona.nombres || '',
        apellidos: persona.apellidos || '',
        email: persona.email || '',
        telefono: persona.telefono || '',
        profesion: persona.profesion || '',
        bautismo_agua: !!persona.bautismo_agua,
        fecha_bautismo_agua: persona.fecha_bautismo_agua || '',
        bautismo_espiritu: !!persona.bautismo_espiritu,
        se_congrega: !!persona.se_congrega,
        pastor_id: persona.pastor_id || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('gestor.personas.update', persona.id));
    };

    return (
        <GestorLayout>
            <Head title="Editar Persona - Gestor BPB" />
            
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.personas.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Editar Persona</h1>
                        <p className="text-sm text-gray-500">Actualizando a {persona.nombres} {persona.apellidos}</p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit}>
                        
                        <PersonaForm data={data} setData={setData} errors={errors} pastores={pastores} />

                        <div className="mt-8 flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.personas.index')}>
                                <Button type="button" variant="outline" className="h-12 px-6">
                                    Cancelar
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing} className="h-12 px-8 flex items-center gap-2">
                                {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                                Actualizar Persona
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
