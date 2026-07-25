import React, { useCallback, useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { AlertCircle, ChevronLeft, ChevronRight, ExternalLink, Loader2, X } from 'lucide-react';

/**
 * Detail types supported by GET /gestor/discipulado/detalle/{type}.
 * Kept in sync with the `where('type', ...)` constraint on the route
 * and the `switch` cases in DiscipuladoController@detalle.
 */
export type StatDetailType = 'total' | 'con-tutor' | 'sin-tutor' | 'tutores-activos';

interface DetallePersona {
    id: number;
    nombres: string;
    apellidos: string;
    cedula: string | null;
    cargo: string | null;
    pastor: {
        id: number;
        nombres: string;
        apellidos: string;
    } | null;
    fecha_asignacion: string | null; // YYYY-MM-DD
    discipulos_count: number | null; // only present for tutores-activos
}

interface PaginatedDetalle {
    data: DetallePersona[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface StatDetailModalProps {
    type: StatDetailType;
    title: string;
    open: boolean;
    onClose: () => void;
}

/**
 * Format YYYY-MM-DD into a human-readable Spanish date.
 * Returns "—" when the date is null so the table stays aligned.
 */
function formatDate(iso: string | null): string {
    if (!iso) return '—';
    // Parse components directly to avoid timezone shifts from new Date().
    const [year, month, day] = iso.split('-');
    const months = [
        'ene', 'feb', 'mar', 'abr', 'may', 'jun',
        'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
    ];
    const m = months[Number(month) - 1] ?? month;
    return `${day} ${m} ${year}`;
}

/**
 * Modal that drills into a discipulado stat card. Fetches a paginated
 * list of personas from GET /gestor/discipulado/detalle/{type} when
 * `open` becomes true and renders them in a table with a per-row
 * "Ver ficha" link back to the persona's show page.
 *
 * Follows the same `fixed inset-0 bg-black/50 z-50` overlay pattern
 * established in Gestor/Personas/Index.tsx — no Radix Dialog, on
 * purpose, so this stays consistent with the rest of the section.
 */
export default function StatDetailModal({ type, title, open, onClose }: StatDetailModalProps) {
    const [data, setData] = useState<PaginatedDetalle | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const fetchPage = useCallback(
        async (pageToLoad: number, signal: AbortSignal) => {
            setLoading(true);
            setError(null);
            try {
                const url = `${route('gestor.discipulado.detalle', type)}?page=${pageToLoad}`;
                const response = await fetch(url, {
                    headers: { Accept: 'application/json' },
                    signal,
                });
                if (!response.ok) {
                    throw new Error(`Error ${response.status}: no se pudo cargar el detalle.`);
                }
                const json: PaginatedDetalle = await response.json();
                setData(json);
                setPage(json.current_page);
            } catch (err) {
                if ((err as { name?: string }).name === 'AbortError') return;
                setError((err as Error).message || 'Error desconocido al cargar el detalle.');
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        },
        [type],
    );

    // Reset and fetch on open. Cancel any in-flight request on close.
    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        setData(null);
        setPage(1);
        setError(null);
        fetchPage(1, controller.signal);
        return () => controller.abort();
    }, [open, type, fetchPage]);

    // Esc key closes the modal.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    // Backdrop click — only close when the click target IS the backdrop,
    // not a child. This is the standard "click outside" pattern.
    const onBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) onClose();
    };

    const personas = data?.data ?? [];
    const isEmpty = !loading && !error && data && personas.length === 0;
    const isTutoresActivos = type === 'tutores-activos';
    const canPrev = !loading && !!data && data.current_page > 1;
    const canNext = !loading && !!data && data.current_page < data.last_page;

    const handlePageChange = (newPage: number) => {
        const controller = new AbortController();
        fetchPage(newPage, controller.signal);
    };

    return (
        <div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="stat-detail-modal-title"
        >
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200 flex flex-col">
                <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
                    <h3 id="stat-detail-modal-title" className="font-bold text-base">
                        {title}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                        aria-label="Cerrar modal"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-auto p-6">
                    {loading && (
                        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                            <Loader2 className="h-8 w-8 animate-spin text-indigo-500 mb-3" />
                            <p className="text-sm">Cargando detalle…</p>
                        </div>
                    )}

                    {error && !loading && (
                        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                            <div>
                                <p className="font-semibold">No se pudo cargar el detalle</p>
                                <p className="text-xs mt-1">{error}</p>
                            </div>
                        </div>
                    )}

                    {isEmpty && (
                        <div className="flex items-center justify-center py-16 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                            <p>No hay personas en esta categoría.</p>
                        </div>
                    )}

                    {!loading && !error && personas.length > 0 && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-600">
                                <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-3 py-2 font-medium">Nombre</th>
                                        <th className="px-3 py-2 font-medium">Tutor</th>
                                        <th className="px-3 py-2 font-medium">Cargo</th>
                                        <th className="px-3 py-2 font-medium">Fecha Asignación</th>
                                        {isTutoresActivos && (
                                            <th className="px-3 py-2 font-medium text-center">Discípulos</th>
                                        )}
                                        <th className="px-3 py-2 font-medium text-right">Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {personas.map((p) => (
                                        <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                                            <td className="px-3 py-2">
                                                <span className="font-medium text-gray-800">
                                                    {p.nombres} {p.apellidos}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2">
                                                {p.pastor ? (
                                                    <span className="text-gray-700">
                                                        {p.pastor.nombres} {p.pastor.apellidos}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">Sin asignar</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2">
                                                {p.cargo ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                        {p.cargo}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">Ninguno</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2 whitespace-nowrap text-gray-600">
                                                {formatDate(p.fecha_asignacion)}
                                            </td>
                                            {isTutoresActivos && (
                                                <td className="px-3 py-2 text-center">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                                                        {p.discipulos_count ?? 0}
                                                    </span>
                                                </td>
                                            )}
                                            <td className="px-3 py-2 text-right">
                                                <Link
                                                    href={route('gestor.personas.show', p.id)}
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                                >
                                                    Ver ficha
                                                    <ExternalLink className="h-3 w-3" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between shrink-0">
                    <div className="text-xs text-gray-500">
                        {data && !loading && !error && data.total > 0 && (
                            <>
                                Mostrando <span className="font-semibold text-gray-700">{data.from}</span>–
                                <span className="font-semibold text-gray-700">{data.to}</span> de{' '}
                                <span className="font-semibold text-gray-700">{data.total}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => handlePageChange(page - 1)}
                            disabled={!canPrev}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            Anterior
                        </button>
                        {data && !loading && (
                            <span className="text-xs text-gray-500">
                                Página {data.current_page} de {data.last_page}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => handlePageChange(page + 1)}
                            disabled={!canNext}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            Siguiente
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
