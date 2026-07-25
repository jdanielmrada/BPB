import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Loader2, Search, UserPlus, X } from 'lucide-react';

/**
 * Pastor eligible as a tutor. Source: GET /gestor/discipulado — the
 * `pastores` prop on Dashboard, filtered server-side to personas whose
 * cargo is in the cargos_mentores whitelist.
 */
export interface PastorOption {
    id: number;
    nombres: string;
    apellidos: string;
    cargo: string | null;
}

/**
 * Persona returned by /gestor/personas/search?q=...
 * `pastor_id` is non-null when the persona already has a tutor assigned —
 * the modal uses this to toggle the required motivo textarea (spec R3).
 */
export interface PersonaSearchResult {
    id: number;
    nombres: string;
    apellidos: string;
    pastor_id: number | null;
}

/**
 * Snapshot of a selected persona. We keep the data captured at the
 * moment of selection so the motivo toggle and the chips remain
 * accurate even if the user clears the search input.
 */
export interface SelectedPersona {
    id: number;
    nombres: string;
    apellidos: string;
    pastor_id: number | null;
}

interface AssignTutorModalProps {
    pastores: PastorOption[];
    open: boolean;
    onClose: () => void;
    onAssigned: () => void;
}

/**
 * Batch tutor-assignment modal.
 *
 * Lets the user pick N personas via a debounced server-side search
 * (`/gestor/personas/search?q=…`, 4-char min, 20 results) and assign
 * them all to a single tutor in one POST. If any selected persona
 * already has a tutor, a motivo is required (server enforces with
 * a 422; we also block client-side for UX).
 *
 * Follows the same `fixed inset-0 bg-black/50 z-50` custom overlay
 * pattern as StatDetailModal and Personas/Index.tsx — no Radix Dialog.
 */
export default function AssignTutorModal({
    pastores,
    open,
    onClose,
    onAssigned,
}: AssignTutorModalProps) {
    const [searchInput, setSearchInput] = useState('');
    const [searchResults, setSearchResults] = useState<PersonaSearchResult[]>([]);
    const [searching, setSearching] = useState(false);
    const [selected, setSelected] = useState<Record<number, SelectedPersona>>({});
    const [tutorId, setTutorId] = useState('');
    const [motivo, setMotivo] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Debounced search. /gestor/personas/search requires q.length >= 4.
    useEffect(() => {
        if (!open) return;

        const q = searchInput.trim();
        if (q.length < 4) {
            setSearchResults([]);
            setSearching(false);
            return;
        }

        const controller = new AbortController();
        setSearching(true);
        const handle = window.setTimeout(() => {
            fetch(`${route('gestor.personas.search')}?q=${encodeURIComponent(q)}`, {
                signal: controller.signal,
                headers: { Accept: 'application/json' },
            })
                .then((r) => r.json())
                .then((json: PersonaSearchResult[]) => {
                    if (controller.signal.aborted) return;
                    setSearchResults(Array.isArray(json) ? json : []);
                })
                .catch((err) => {
                    if ((err as { name?: string }).name === 'AbortError') return;
                    console.error('personas/search failed', err);
                    setSearchResults([]);
                })
                .finally(() => {
                    if (!controller.signal.aborted) setSearching(false);
                });
        }, 250);

        return () => {
            window.clearTimeout(handle);
            controller.abort();
        };
    }, [searchInput, open]);

    // Reset everything when the modal closes so reopens start clean.
    useEffect(() => {
        if (open) return;
        setSearchInput('');
        setSearchResults([]);
        setSelected({});
        setTutorId('');
        setMotivo('');
        setError(null);
        setSubmitting(false);
    }, [open]);

    // Esc key closes the modal.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !submitting) onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose, submitting]);

    const onBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget && !submitting) onClose();
    };

    const selectedList = useMemo(() => Object.values(selected), [selected]);
    const selectedCount = selectedList.length;
    const reasignCount = useMemo(
        () => selectedList.filter((p) => p.pastor_id !== null).length,
        [selectedList],
    );
    const motivoRequired = reasignCount > 0;
    const motivoValid = !motivoRequired || motivo.trim().length > 0;

    const togglePersona = useCallback((p: PersonaSearchResult) => {
        setSelected((prev) => {
            const next = { ...prev };
            if (next[p.id]) {
                delete next[p.id];
            } else {
                next[p.id] = {
                    id: p.id,
                    nombres: p.nombres,
                    apellidos: p.apellidos,
                    pastor_id: p.pastor_id,
                };
            }
            return next;
        });
    }, []);

    const removePersona = useCallback((id: number) => {
        setSelected((prev) => {
            if (!prev[id]) return prev;
            const next = { ...prev };
            delete next[id];
            return next;
        });
    }, []);

    const canSubmit =
        selectedCount > 0 &&
        tutorId !== '' &&
        motivoValid &&
        !submitting;

    const submit = useCallback(async () => {
        if (!canSubmit) return;

        setSubmitting(true);
        setError(null);
        try {
            const response = await fetch(route('gestor.discipulado.batch-assign'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null)
                            ?.content ?? '',
                },
                body: JSON.stringify({
                    persona_ids: selectedList.map((p) => p.id),
                    tutor_id: Number(tutorId),
                    motivo: motivoRequired ? motivo.trim() : motivo.trim() || null,
                }),
            });

            if (!response.ok) {
                // Try to surface a structured error from the controller.
                let message = `Error ${response.status}: no se pudo asignar el tutor.`;
                try {
                    const data = await response.json();
                    if (data && typeof data.message === 'string') {
                        message = data.message;
                    } else if (data && data.errors) {
                        const first = Object.values(data.errors).flat()[0];
                        if (typeof first === 'string') message = first;
                    }
                } catch {
                    // body wasn't JSON; keep the generic message
                }
                throw new Error(message);
            }

            // Success: close + let the parent reload the dashboard.
            onAssigned();
            onClose();
        } catch (err) {
            if ((err as { name?: string }).name === 'AbortError') return;
            setError((err as Error).message || 'Error desconocido al asignar.');
        } finally {
            setSubmitting(false);
        }
    }, [canSubmit, selectedList, tutorId, motivo, motivoRequired, onAssigned, onClose]);

    const motivoLabel = useMemo(() => {
        if (selectedCount === 0) return '';
        if (reasignCount === 0) {
            return 'Motivo del cambio (opcional)';
        }
        if (reasignCount === selectedCount) {
            return `Motivo del cambio (requerido para ${reasignCount} persona${reasignCount === 1 ? '' : 's'} que ya tiene${reasignCount === 1 ? '' : 'n'} tutor)`;
        }
        return `Motivo del cambio — ${reasignCount} de ${selectedCount} requieren motivo`;
    }, [selectedCount, reasignCount]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-tutor-modal-title"
        >
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200 flex flex-col">
                {/* Header */}
                <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        <UserPlus className="h-5 w-5" />
                        <h3 id="assign-tutor-modal-title" className="font-bold text-base">
                            Asignar Tutor
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="text-gray-400 hover:text-white transition-colors disabled:opacity-40"
                        aria-label="Cerrar modal"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-auto p-6 space-y-5">
                    {error && (
                        <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                            <p>{error}</p>
                        </div>
                    )}

                    {/* Persona multi-select */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-800">
                            Personas a asignar <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Buscar por nombre o apellido (mín. 4 caracteres)..."
                                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                disabled={submitting}
                            />
                            {searching && (
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <Loader2 className="h-4 w-4 text-gray-400 animate-spin" />
                                </div>
                            )}
                        </div>

                        {/* Search results — checkboxes */}
                        {searchInput.trim().length >= 4 && (
                            <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto bg-gray-50">
                                {searching && searchResults.length === 0 ? (
                                    <div className="flex items-center justify-center py-6 text-xs text-gray-500">
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Buscando…
                                    </div>
                                ) : searchResults.length === 0 ? (
                                    <div className="py-6 text-center text-xs text-gray-500">
                                        No se encontraron personas.
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-gray-100">
                                        {searchResults.map((p) => {
                                            const isSelected = !!selected[p.id];
                                            return (
                                                <li key={p.id}>
                                                    <label
                                                        className={`flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-white ${
                                                            isSelected ? 'bg-indigo-50' : ''
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => togglePersona(p)}
                                                            disabled={submitting}
                                                            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                        />
                                                        <span className="flex-1 text-sm text-gray-800">
                                                            {p.nombres} {p.apellidos}
                                                        </span>
                                                        {p.pastor_id !== null && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                                                ya tiene tutor
                                                            </span>
                                                        )}
                                                    </label>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        )}

                        {searchInput.trim().length < 4 && selectedCount === 0 && (
                            <p className="text-xs text-gray-500">
                                Escribí al menos 4 caracteres para buscar personas.
                            </p>
                        )}

                        {/* Selected chips */}
                        {selectedCount > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {selectedList.map((p) => (
                                    <span
                                        key={p.id}
                                        className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-full text-xs font-medium"
                                    >
                                        {p.nombres} {p.apellidos}
                                        {p.pastor_id !== null && (
                                            <span className="text-[10px] text-amber-600">•</span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removePersona(p.id)}
                                            disabled={submitting}
                                            className="ml-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-indigo-200 disabled:opacity-40"
                                            aria-label={`Quitar a ${p.nombres}`}
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Tutor select */}
                    <div className="space-y-2">
                        <label
                            htmlFor="assign-tutor-select"
                            className="block text-sm font-medium text-gray-800"
                        >
                            Tutor <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="assign-tutor-select"
                            value={tutorId}
                            onChange={(e) => setTutorId(e.target.value)}
                            disabled={submitting || pastores.length === 0}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
                        >
                            <option value="" disabled>
                                {pastores.length === 0
                                    ? 'No hay tutores disponibles'
                                    : 'Seleccionar tutor...'}
                            </option>
                            {pastores.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.nombres} {p.apellidos}
                                    {p.cargo ? ` — ${p.cargo}` : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Motivo — conditional */}
                    {selectedCount > 0 && (
                        <div className="space-y-2">
                            <label
                                htmlFor="assign-tutor-motivo"
                                className="block text-sm font-medium text-gray-800"
                            >
                                {motivoLabel}
                            </label>
                            <textarea
                                id="assign-tutor-motivo"
                                value={motivo}
                                onChange={(e) => setMotivo(e.target.value.slice(0, 500))}
                                required={motivoRequired}
                                disabled={submitting}
                                maxLength={500}
                                rows={3}
                                placeholder={
                                    motivoRequired
                                        ? 'Explicá brevemente el motivo del cambio…'
                                        : 'Opcional para primeras asignaciones'
                                }
                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-50 resize-none"
                            />
                            {motivoRequired && (
                                <p className="text-xs text-amber-600">
                                    <AlertCircle className="inline h-3 w-3 mr-1 -mt-0.5" />
                                    {reasignCount} de las personas seleccionadas ya tienen tutor.
                                </p>
                            )}
                            <p className="text-xs text-gray-400 text-right">
                                {motivo.length}/500
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={submit}
                        disabled={!canSubmit}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Asignando…
                            </>
                        ) : (
                            <>
                                <Check className="h-4 w-4" />
                                {selectedCount === 0
                                    ? 'Asignar tutor'
                                    : `Asignar tutor a ${selectedCount} persona${selectedCount === 1 ? '' : 's'}`}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
