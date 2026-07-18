import React, { useMemo, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2, Search } from 'lucide-react';

interface PersonaLite {
    id: number;
    nombres: string;
    apellidos: string;
}

interface CohorteLite {
    id: number;
    nombre: string;
    afi_level_id: number;
}

interface LevelLite {
    id: number;
    name_es: string;
}

export default function Create({
    personas,
    cohortes,
    mentores,
    levels,
}: {
    personas: PersonaLite[];
    cohortes: CohorteLite[];
    mentores: PersonaLite[];
    levels: LevelLite[];
}) {
    const { data, setData, post, processing, errors } = useForm<{
        persona_id: string;
        cohorte_id: string;
        mentor_id: string;
        afi_level_id: string;
        joined_at: string;
    }>({
        persona_id: '',
        cohorte_id: '',
        mentor_id: '',
        afi_level_id: '',
        joined_at: new Date().toISOString().slice(0, 10),
    });

    const [personaSearch, setPersonaSearch] = useState('');
    const [mentorSearch, setMentorSearch] = useState('');

    const filteredPersonas = useMemo(() => {
        const s = personaSearch.trim().toLowerCase();
        if (!s) return personas;
        return personas.filter((p) =>
            `${p.nombres} ${p.apellidos}`.toLowerCase().includes(s)
        );
    }, [personas, personaSearch]);

    const filteredMentores = useMemo(() => {
        const s = mentorSearch.trim().toLowerCase();
        if (!s) return mentores;
        return mentores.filter((p) =>
            `${p.nombres} ${p.apellidos}`.toLowerCase().includes(s)
        );
    }, [mentores, mentorSearch]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('gestor.afi-estudiantes.store'));
    };

    return (
        <GestorLayout>
            <Head title="Nueva Inscripción AFI - Gestor BPB" />

            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Link href={route('gestor.afi-estudiantes.index')}>
                        <Button variant="outline" size="icon" className="h-10 w-10">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Nueva Inscripción</h1>
                        <p className="text-sm text-gray-500">
                            Inscribe una persona en una cohorte con su mentor.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        {/* Persona */}
                        <div className="space-y-2">
                            <Label htmlFor="persona_id">
                                Persona <span className="text-red-500">*</span>
                            </Label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-4 w-4 text-gray-400" />
                                </div>
                                <Input
                                    type="search"
                                    placeholder="Buscar persona..."
                                    value={personaSearch}
                                    onChange={(e) => setPersonaSearch(e.target.value)}
                                    className="pl-10 mb-2"
                                />
                            </div>
                            <select
                                id="persona_id"
                                value={data.persona_id}
                                onChange={(e) => setData('persona_id', e.target.value)}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.persona_id ? 'border-red-500' : 'border-input'
                                }`}
                                size={Math.min(filteredPersonas.length + 1, 8)}
                            >
                                <option value="">Selecciona una persona</option>
                                {filteredPersonas.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombres} {p.apellidos}
                                    </option>
                                ))}
                            </select>
                            {errors.persona_id && (
                                <p className="text-red-500 text-sm">{errors.persona_id}</p>
                            )}
                        </div>

                        {/* Cohorte */}
                        <div className="space-y-2">
                            <Label htmlFor="cohorte_id">
                                Cohorte <span className="text-red-500">*</span>
                            </Label>
                            <select
                                id="cohorte_id"
                                value={data.cohorte_id}
                                onChange={(e) => {
                                    setData('cohorte_id', e.target.value);
                                    // Auto-fill level from cohorte.
                                    const c = cohortes.find((c) => c.id === Number(e.target.value));
                                    if (c) setData('afi_level_id', String(c.afi_level_id));
                                }}
                                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                                    errors.cohorte_id ? 'border-red-500' : 'border-input'
                                }`}
                            >
                                <option value="">Selecciona una cohorte</option>
                                {cohortes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.nombre}
                                    </option>
                                ))}
                            </select>
                            {errors.cohorte_id && (
                                <p className="text-red-500 text-sm">{errors.cohorte_id}</p>
                            )}
                        </div>

                        {/* Nivel AFI (auto-filled) */}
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
                            {errors.afi_level_id && (
                                <p className="text-red-500 text-sm">{errors.afi_level_id}</p>
                            )}
                        </div>

                        {/* Mentor */}
                        <div className="space-y-2">
                            <Label htmlFor="mentor_id">Mentor (opcional)</Label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-4 w-4 text-gray-400" />
                                </div>
                                <Input
                                    type="search"
                                    placeholder="Buscar mentor..."
                                    value={mentorSearch}
                                    onChange={(e) => setMentorSearch(e.target.value)}
                                    className="pl-10 mb-2"
                                />
                            </div>
                            <select
                                id="mentor_id"
                                value={data.mentor_id}
                                onChange={(e) => setData('mentor_id', e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                size={Math.min(filteredMentores.length + 1, 6)}
                            >
                                <option value="">Sin mentor</option>
                                {filteredMentores.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombres} {p.apellidos}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Joined at */}
                        <div className="space-y-2">
                            <Label htmlFor="joined_at">
                                Fecha de ingreso <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="joined_at"
                                type="date"
                                value={data.joined_at}
                                onChange={(e) => setData('joined_at', e.target.value)}
                                className={errors.joined_at ? 'border-red-500' : ''}
                            />
                            {errors.joined_at && (
                                <p className="text-red-500 text-sm">{errors.joined_at}</p>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <Link href={route('gestor.afi-estudiantes.index')}>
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
                                Inscribir Estudiante
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
