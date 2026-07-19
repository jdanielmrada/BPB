import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, X, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MinisterioLite {
    id: number;
    nombre: string;
}

interface MinisterioSelectorProps {
    availableMinisterios: MinisterioLite[];
    selectedMinisterios: MinisterioLite[];
    onChange: (next: MinisterioLite[]) => void;
    errors?: Record<string, string>;
}

/**
 * Searchable multi-select for ministerios.
 *
 * Pattern matches `ServidorSelector`: text input filters the available list,
 * clicking a result promotes it to the selected set, and each selected item
 * renders as a removable chip. Already-selected ministerios are hidden from
 * the dropdown so the same row can't be added twice. The dropdown only
 * appears once the user starts typing so the closed state isn't noisy.
 */
export default function MinisterioSelector({
    availableMinisterios,
    selectedMinisterios,
    onChange,
    errors = {},
}: MinisterioSelectorProps) {
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedIds = useMemo(
        () => new Set(selectedMinisterios.map((m) => m.id)),
        [selectedMinisterios],
    );

    const filtered = useMemo(() => {
        const s = search.trim().toLowerCase();
        return availableMinisterios.filter((m) => {
            if (selectedIds.has(m.id)) return false;
            if (!s) return true;
            return m.nombre.toLowerCase().includes(s);
        });
    }, [availableMinisterios, selectedIds, search]);

    // Close the dropdown when clicking anywhere outside the selector.
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleAdd = (m: MinisterioLite) => {
        onChange([...selectedMinisterios, m]);
        setSearch('');
        // Keep focus on the input so the user can keep adding in one pass.
        setIsOpen(true);
    };

    const handleRemove = (id: number) => {
        onChange(selectedMinisterios.filter((m) => m.id !== id));
    };

    const showDropdown = isOpen && search.trim() !== '';

    return (
        <div className="space-y-4" ref={containerRef}>
            {/* Search + dropdown */}
            <div className="space-y-2">
                <Label htmlFor="ministerio-search">Buscar ministerios</Label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-400" />
                    </div>
                    <Input
                        id="ministerio-search"
                        type="search"
                        autoComplete="off"
                        placeholder="Escribe para buscar ministerios disponibles..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        className="pl-10"
                    />
                    {showDropdown && (
                        <div className="absolute z-20 mt-1 w-full max-h-64 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg">
                            {filtered.length === 0 ? (
                                <p className="text-sm text-gray-400 italic text-center py-4 px-3">
                                    No se encontraron ministerios
                                </p>
                            ) : (
                                <ul className="divide-y divide-gray-100">
                                    {filtered.slice(0, 50).map((m) => (
                                        <li
                                            key={m.id}
                                            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 cursor-pointer"
                                            onMouseDown={(e) => {
                                                // mousedown (not click) so the
                                                // input doesn't blur before the
                                                // selection registers.
                                                e.preventDefault();
                                                handleAdd(m);
                                            }}
                                        >
                                            <Users className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                            <span className="text-gray-800 truncate">
                                                {m.nombre}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {filtered.length > 50 && (
                                <p className="text-xs text-gray-400 italic text-center py-2 border-t">
                                    Mostrando 50 de {filtered.length}. Refina la búsqueda para ver más.
                                </p>
                            )}
                        </div>
                    )}
                </div>
                <p className="text-xs text-gray-500">
                    Empieza a escribir para ver los ministerios disponibles.
                </p>
            </div>

            {errors.ministerios && (
                <p className="text-red-500 text-sm">{errors.ministerios}</p>
            )}

            {/* Selected chips */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-medium text-gray-600 uppercase flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> Ministerios seleccionados
                    </p>
                    <span className="text-xs text-gray-500">
                        {selectedMinisterios.length} seleccionado
                        {selectedMinisterios.length === 1 ? '' : 's'}
                    </span>
                </div>
                {selectedMinisterios.length === 0 ? (
                    <p className="text-sm text-gray-400 italic text-center py-6 border border-dashed border-gray-200 rounded-lg bg-gray-50/50">
                        Aún no agregaste ministerios a este evento.
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {selectedMinisterios.map((m) => (
                            <span
                                key={m.id}
                                className={cn(
                                    'inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-full text-sm font-medium',
                                    'bg-blue-50 text-blue-800 border border-blue-200',
                                )}
                            >
                                <Users className="h-3.5 w-3.5 text-blue-500" />
                                {m.nombre}
                                <button
                                    type="button"
                                    onClick={() => handleRemove(m.id)}
                                    className="ml-0.5 inline-flex items-center justify-center h-6 w-6 rounded-full text-blue-600 hover:text-white hover:bg-blue-600 transition-colors"
                                    title={`Quitar ${m.nombre}`}
                                    aria-label={`Quitar ${m.nombre}`}
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
