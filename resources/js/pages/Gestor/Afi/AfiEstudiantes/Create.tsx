import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Loader2, Search, X, UserCheck } from 'lucide-react';

interface PersonaLite {
    id: number;
    nombres: string;
    apellidos: string;
}

interface CohorteLite {
    id: number;
    nombre: string;
    afi_level_id: number;
    profesor_id: number | null;
    profesor?: { id: number; nombres: string; apellidos: string } | null;
}

interface LevelLite {
    id: number;
    name_es: string;
}

export default function Create({
    cohortes,
    levels,
}: {
    cohortes: CohorteLite[];
    levels: LevelLite[];
}) {
    const { data, setData, post, processing, errors } = useForm<{
        persona_ids: number[];
        cohorte_id: string;
        afi_level_id: string;
        joined_at: string;
    }>({
        persona_ids: [],
        cohorte_id: '',
        afi_level_id: '',
        joined_at: new Date().toISOString().slice(0, 10),
    });

    // Server-side persona search (>=4 chars).
    const [searchInput, setSearchInput] = useState('');
    const [searchResults, setSearchResults] = useState<PersonaLite[]>([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        const q = searchInput.trim();
        if (q.length < 4) {
            setSearchResults([]);
            return;
        }

        const controller = new AbortController();
        setSearching(true);
        const handle = setTimeout(() => {
            fetch(route('gestor.personas.search') + '?q=' + encodeURIComponent(q), {
                signal: controller.signal,
                headers: { Accept: 'application/json' },
            })
                .then((r) => r.json())
                .then((json) => setSearchResults(Array.isArray(json) ? json : []))
                .catch((err) => {
                    if (err?.name !== 'AbortError') console.error(err);
                })
                .finally(() => setSearching(false));
        }, 250);

        return () => {
            clearTimeout(handle);
            controller.abort();
        };
    }, [searchInput]);

    // Derive the selected cohorte for the auto profesor display.
    const selectedCohorte = useMemo(
        () => cohortes.find((c) => c.id === Number(data.cohorte_id)),
        [cohortes, data.cohorte_id]
    );

    // Derive the auto-asignado mentor from the cohorte (read-only).
    const autoProfesor = selectedCohorte?.profesor
        ? `${selectedCohorte.profesor.nombres} ${selectedCohorte.profesor.apellidos}`
        : null;

    const togglePersona = (p: PersonaLite) => {
        if (data.persona_ids.includes(p.id)) {
            setData('persona_ids', data.persona_ids.filter((x) => x !== p.id));
        } else {
            setData('persona_ids', [...data.persona_ids, p.id]);
        }
    };

    const removePersona = (id: number) => {
        setData('persona_ids', data.persona_ids.filter((x) => x !== id));
    };

    // Get display info for currently selected personas from results (cache).
    const selectedPersonas = useMemo(() => {
        return data.persona_ids.map((id) => {
            const found = searchResults.find((p) => p.id === id);
            return found ?? { id, nombres: 'ID ' + id, apellidos: '' };
        });
    }, [data.persona_ids, searchResults]);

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
                            Inscribe una o varias personas en una cohorte. El mentor se asigna automáticamente desde la cohorte.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        {/* Personas (multi-select via server search) */}
                        <div className="space-y-2">
                            <Label>
                                Personas <span className="text-red-500">*</span>
                            </Label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-4 w-4 text-gray-400" />
                                </div>
                                <Input
                                    type="search"
                                    placeholder="Buscar persona (mín. 4 caracteres)..."
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            {searchInput.length > 0 && searchInput.trim().length < 4 && (
                                <p className="text-xs text-amber-600">Mínimo 4 caracteres para buscar.</p>
                            )}
                            {searching && <p className="text-xs text-gray-500">Buscando...</p>}
                            {!searching && searchInput.trim().length >= 4 && searchResults.length === 0 && (
                                <p className="text-xs text-gray-500">Sin resultados.</p>
                            )}
                            {searchResults.length > 0 && (
                                <div className="border rounded-md divide-y max-h-56 overflow-y-auto">
                                    {searchResults.map((p) => {
                                        const selected = data.persona_ids.includes(p.id);
                                        return (
                                            <button
                                                type="button"
                                                key={p.id}
                                                onClick={() => togglePersona(p)}
                                                className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${
                                                    selected ? 'bg-blue-50 text-blue-900' : 'hover:bg-gray-50'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selected}
                                                    readOnly
                                                    className="h-4 w-4 text-blue-600 rounded border-gray-300"
                                                />
                                                <span>
                                                    {p.nombres} {p.apellidos}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Selected personas as removable chips */}
                            {data.persona_ids.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {selectedPersonas.map((p) => (
                                        <span
                                            key={p.id}
                                            className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-1 rounded-full"
                                        >
                                            <UserCheck className="h-3 w-3" />
                                            {p.nombres} {p.apellidos}
                                            <button
                                                type="button"
                                                onClick={() => removePersona(p.id)}
                                                className="hover:text-red-600"
                                                aria-label="Quitar"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                            {errors.persona_ids && (
                                <p className="text-red-500 text-sm">{errors.persona_ids}</p>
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
                                    const c = cohortes.find((x) => x.id === Number(e.target.value));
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
                                        {c.profesor
                                            ? ` — Prof: ${c.profesor.nombres} ${c.profesor.apellidos}`
                                            : ''}
                                    </option>
                                ))}
                            </select>
                            {errors.cohorte_id && (
                                <p className="text-red-500 text-sm">{errors.cohorte_id}</p>
                            )}
                        </div>

                        {/* Nivel AFI (auto-filled, but displayable) */}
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

                        {/* Profesor (read-only, auto from cohorte) */}
                        <div className="space-y-2">
                            <Label>Profesor (asignado automáticamente)</Label>
                            <div className="flex h-10 w-full items-center rounded-md border border-input bg-slate-50 px-3 text-sm text-slate-600">
                                {autoProfesor ?? <span className="italic text-slate-400">Selecciona una cohorte</span>}
                            </div>
                            <p className="text-xs text-slate-500">
                                El mentor de los nuevos estudiantes se asigna automáticamente desde el <code>profesor_id</code> de la cohorte.
                            </p>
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
                                disabled={processing || data.persona_ids.length === 0}
                                className="h-12 px-8 flex items-center gap-2"
                            >
                                {processing ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Save className="h-5 w-5" />
                                )}
                                Inscribir {data.persona_ids.length > 0 ? `(${data.persona_ids.length})` : ''}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </GestorLayout>
    );
}
