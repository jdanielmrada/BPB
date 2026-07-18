import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, Plus, X, UserPlus } from 'lucide-react';

export interface PersonaLite {
    id: number;
    nombres: string;
    apellidos: string;
}

export interface SelectedMember {
    persona_id: number;
    nombres: string;
    apellidos: string;
    rol: string;
}

const ROLE_OPTIONS: { value: string; label: string; color: string }[] = [
    { value: 'padre', label: 'Padre', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    { value: 'madre', label: 'Madre', color: 'bg-pink-100 text-pink-800 border-pink-200' },
    { value: 'hijo', label: 'Hijo/a', color: 'bg-green-100 text-green-800 border-green-200' },
    { value: 'conyuge', label: 'Cónyuge', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    { value: 'tutor', label: 'Tutor', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    { value: 'otro', label: 'Otro', color: 'bg-slate-100 text-slate-800 border-slate-200' },
];

const ROLE_COLOR_MAP: Record<string, string> = ROLE_OPTIONS.reduce(
    (acc, r) => ({ ...acc, [r.value]: r.color }),
    {} as Record<string, string>
);

export const ROLE_LABELS: Record<string, string> = ROLE_OPTIONS.reduce(
    (acc, r) => ({ ...acc, [r.value]: r.label }),
    {} as Record<string, string>
);

interface MemberSelectorProps {
    availablePersonas: PersonaLite[];
    selectedMembers: SelectedMember[];
    onChange: (next: SelectedMember[]) => void;
    errors?: Record<string, string>;
}

export default function MemberSelector({
    availablePersonas,
    selectedMembers,
    onChange,
    errors = {},
}: MemberSelectorProps) {
    const [search, setSearch] = useState('');
    const [rolDraft, setRolDraft] = useState<string>('hijo');

    const selectedIds = useMemo(
        () => new Set(selectedMembers.map((m) => m.persona_id)),
        [selectedMembers]
    );

    const availableFiltered = useMemo(() => {
        const s = search.trim().toLowerCase();
        if (!s) return availablePersonas.filter((p) => !selectedIds.has(p.id));
        return availablePersonas.filter((p) => {
            if (selectedIds.has(p.id)) return false;
            const full = `${p.nombres} ${p.apellidos}`.toLowerCase();
            return full.includes(s);
        });
    }, [availablePersonas, selectedIds, search]);

    const handleAdd = (persona: PersonaLite) => {
        onChange([
            ...selectedMembers,
            {
                persona_id: persona.id,
                nombres: persona.nombres,
                apellidos: persona.apellidos,
                rol: rolDraft,
            },
        ]);
        setSearch('');
    };

    const handleRemove = (personaId: number) => {
        onChange(selectedMembers.filter((m) => m.persona_id !== personaId));
    };

    const handleRolChange = (personaId: number, newRol: string) => {
        onChange(
            selectedMembers.map((m) =>
                m.persona_id === personaId ? { ...m, rol: newRol } : m
            )
        );
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                {/* Search input */}
                <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="member-search">Buscar persona</Label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <Input
                            id="member-search"
                            type="search"
                            placeholder="Buscar por nombre o apellido..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                {/* Default rol for newly added members */}
                <div className="space-y-2">
                    <Label htmlFor="rol-draft">Rol por defecto al agregar</Label>
                    <select
                        id="rol-draft"
                        value={rolDraft}
                        onChange={(e) => setRolDraft(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        {ROLE_OPTIONS.map((r) => (
                            <option key={r.value} value={r.value}>
                                {r.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {errors.miembros && (
                <p className="text-red-500 text-sm">{errors.miembros}</p>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Available personas */}
                <div className="border border-gray-200 rounded-lg bg-white">
                    <div className="px-3 py-2 border-b bg-gray-50 text-xs font-medium text-gray-600 uppercase flex items-center gap-1">
                        <UserPlus className="h-3.5 w-3.5" /> Disponibles
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                        {availableFiltered.length === 0 ? (
                            <p className="text-sm text-gray-400 italic text-center py-6">
                                {search ? 'Sin coincidencias.' : 'Todas las personas ya fueron agregadas.'}
                            </p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {availableFiltered.slice(0, 50).map((p) => (
                                    <li
                                        key={p.id}
                                        className="flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50"
                                    >
                                        <span className="text-gray-800">
                                            {p.nombres} {p.apellidos}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleAdd(p)}
                                            className="h-7 px-2 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
                                        >
                                            <Plus className="h-3.5 w-3.5 mr-1" />
                                            Agregar
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {availableFiltered.length > 50 && (
                            <p className="text-xs text-gray-400 italic text-center py-2 border-t">
                                Mostrando 50 de {availableFiltered.length}. Refina la búsqueda para ver más.
                            </p>
                        )}
                    </div>
                </div>

                {/* Selected members */}
                <div className="border border-gray-200 rounded-lg bg-white">
                    <div className="px-3 py-2 border-b bg-gray-50 text-xs font-medium text-gray-600 uppercase flex items-center justify-between">
                        <span className="flex items-center gap-1">
                            <UserPlus className="h-3.5 w-3.5" /> Miembros de la familia
                        </span>
                        <span className="text-gray-500 normal-case">
                            {selectedMembers.length} seleccionado{selectedMembers.length === 1 ? '' : 's'}
                        </span>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                        {selectedMembers.length === 0 ? (
                            <p className="text-sm text-gray-400 italic text-center py-6">
                                Aún no agregaste miembros.
                            </p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {selectedMembers.map((m) => {
                                    const colorClass = ROLE_COLOR_MAP[m.rol] || 'bg-slate-100 text-slate-800';
                                    return (
                                        <li
                                            key={m.persona_id}
                                            className="flex items-center gap-2 px-3 py-2 text-sm"
                                        >
                                            <div className="flex-1 min-w-0">
                                                <p className="text-gray-800 truncate">
                                                    {m.nombres} {m.apellidos}
                                                </p>
                                            </div>
                                            <select
                                                value={m.rol}
                                                onChange={(e) => handleRolChange(m.persona_id, e.target.value)}
                                                className={`h-7 text-xs rounded-md border px-2 font-medium ${colorClass}`}
                                            >
                                                {ROLE_OPTIONS.map((r) => (
                                                    <option key={r.value} value={r.value}>
                                                        {r.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleRemove(m.persona_id)}
                                                className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                title="Quitar miembro"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
