import React, { useState, useEffect, useCallback } from 'react';
import { X, Search, GraduationCap, Loader2, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AfiRecord {
    id: number;
    nivel: string;
    nivel_slug: string | null;
    nivel_color: string | null;
    cohorte: string;
    cohorte_seccion: string | null;
    mentor_nombres: string | null;
    mentor_apellidos: string | null;
    joined_at: string;
    status: 'active' | 'historical';
    is_featured: boolean;
    is_premium: boolean;
    proyectos_count: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    personaId: number;
    personaNombre: string;
}

const LEVEL_COLORS: Record<string, string> = {
    green: 'bg-bpb-green/15 text-bpb-green-dark',
    yellow: 'bg-bpb-yellow/20 text-bpb-yellow-dark',
    black: 'bg-gray-100 text-gray-700',
};

export default function AfiModal({ isOpen, onClose, personaId, personaNombre }: Props) {
    const [records, setRecords] = useState<AfiRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({ page: String(page) });
            if (search) params.set('search', search);
            if (statusFilter !== 'all') params.set('status', statusFilter);

            const url = route('gestor.personas.afi', personaId) + '?' + params.toString();
            const response = await fetch(url, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            if (!response.ok) throw new Error(`Error ${response.status}`);
            const json = await response.json();
            setRecords(json.data || []);
            setLastPage(json.last_page || 1);
            setTotal(json.total || 0);
        } catch (e: any) {
            setError(e.message || 'Error al cargar los datos');
            setRecords([]);
        } finally {
            setLoading(false);
        }
    }, [personaId, page, search, statusFilter]);

    useEffect(() => {
        if (isOpen) { setPage(1); fetchData(); }
    }, [isOpen, search, statusFilter]);

    useEffect(() => {
        if (isOpen) fetchData();
    }, [page]);

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('es-DO');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 sticky top-0 bg-white z-10">
                    <div>
                        <h3 className="font-display text-lg font-bold text-gray-900 flex items-center gap-2">
                            <GraduationCap className="h-5 w-5 text-indigo-600" />
                            AFI — Escuela de Formación de {personaNombre}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">{total} inscripción{total !== 1 ? 'es' : ''}</p>
                    </div>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="px-6 py-3 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input placeholder="Buscar por nivel o cohorte..." value={search}
                            onChange={e => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
                    </div>
                    <div className="flex gap-1">
                        {['all', 'active', 'historical'].map(s => (
                            <Button key={s} size="sm" variant={statusFilter === s ? 'default' : 'outline'}
                                onClick={() => { setStatusFilter(s); setPage(1); }} className="text-xs h-8">
                                {s === 'all' ? 'Todos' : s === 'active' ? 'Activos' : 'Histórico'}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 font-medium">Nivel</th>
                                <th className="px-6 py-3 font-medium">Cohorte</th>
                                <th className="px-6 py-3 font-medium">Sección</th>
                                <th className="px-6 py-3 font-medium">Mentor</th>
                                <th className="px-6 py-3 font-medium">Ingreso</th>
                                <th className="px-6 py-3 font-medium text-center">Proyectos</th>
                                <th className="px-6 py-3 font-medium">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={7} className="text-center py-12"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" /></td></tr>
                            ) : error ? (
                                <tr><td colSpan={7} className="text-center py-12 text-red-500 text-sm">{error}</td></tr>
                            ) : records.length === 0 ? (
                                <tr><td colSpan={7} className="text-center py-12 text-gray-400 italic">No se encontraron inscripciones en AFI.</td></tr>
                            ) : (
                                records.map((r, i) => (
                                    <tr key={`${r.id}-${i}`} className={`border-b ${r.status === 'historical' ? 'bg-gray-50/50 text-gray-400' : 'hover:bg-gray-50'}`}>
                                        <td className="px-6 py-3">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${LEVEL_COLORS[r.nivel_color || 'black'] || 'bg-gray-100 text-gray-600'}`}>
                                                    {r.nivel}
                                                </span>
                                                {r.is_premium && <Star className="h-3 w-3 fill-amber-500 text-amber-500" />}
                                            </div>
                                        </td>
                                        <td className="px-6 py-3 font-medium text-gray-900">{r.cohorte}</td>
                                        <td className="px-6 py-3">{r.cohorte_seccion || '—'}</td>
                                        <td className="px-6 py-3">{r.mentor_nombres ? `${r.mentor_nombres} ${r.mentor_apellidos}` : '—'}</td>
                                        <td className="px-6 py-3 whitespace-nowrap">{formatDate(r.joined_at)}</td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${r.proyectos_count > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'}`}>
                                                {r.proyectos_count}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${r.status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                                                {r.status === 'active' ? 'Activo' : 'Histórico'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {lastPage > 1 && (
                    <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 text-sm text-gray-600">
                        <p>Página {page} de {lastPage}</p>
                        <div className="flex gap-1">
                            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                            <Button size="sm" variant="outline" disabled={page >= lastPage} onClick={() => setPage(p => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
