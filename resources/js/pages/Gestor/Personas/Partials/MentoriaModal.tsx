import React, { useState, useEffect, useCallback } from 'react';
import { X, Search, Users, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface MentoriaRecord {
    id: number;
    nombres: string;
    apellidos: string;
    email: string | null;
    telefono: string | null;
    cargo: string | null;
    status: 'active' | 'historical';
    started_at: string;
    ended_at: string | null;
    motivo: string | null;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    personaId: number;
    personaNombre: string;
}

export default function MentoriaModal({ isOpen, onClose, personaId, personaNombre }: Props) {
    const [records, setRecords] = useState<MentoriaRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({ page: String(page) });
            if (search) params.set('search', search);
            if (statusFilter !== 'all') params.set('status', statusFilter);
            
            const url = route('gestor.personas.mentoria', personaId) + '?' + params.toString();
            const response = await fetch(url, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }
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
        if (isOpen) {
            setPage(1);
            fetchData();
        }
    }, [isOpen, search, statusFilter]);

    useEffect(() => {
        if (isOpen) fetchData();
    }, [page]);

    const formatDuration = (start: string, end: string | null) => {
        const startDate = new Date(start);
        const endDate = end ? new Date(end) : new Date();
        const diffDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        const months = Math.floor(diffDays / 30);
        const days = diffDays % 30;
        if (months === 0 && days === 0) return 'Menos de 1 día';
        const parts: string[] = [];
        if (months > 0) parts.push(`${months} mes${months !== 1 ? 'es' : ''}`);
        if (days > 0) parts.push(`${days} día${days !== 1 ? 's' : ''}`);
        return parts.join(', ');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 sticky top-0 bg-white z-10">
                    <div>
                        <h3 className="font-display text-lg font-bold text-gray-900 flex items-center gap-2">
                            <Users className="h-5 w-5 text-purple-500" />
                            Personas a cargo de {personaNombre}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">{total} resultado{total !== 1 ? 's' : ''}</p>
                    </div>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="px-6 py-3 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            placeholder="Buscar por nombre..."
                            value={search}
                            onChange={e => { setSearch(e.target.value); setPage(1); }}
                            className="pl-10"
                        />
                    </div>
                    <div className="flex gap-1">
                        {['all', 'active', 'historical'].map(s => (
                            <Button
                                key={s}
                                size="sm"
                                variant={statusFilter === s ? 'default' : 'outline'}
                                onClick={() => { setStatusFilter(s); setPage(1); }}
                                className="text-xs h-8"
                            >
                                {s === 'all' ? 'Todos' : s === 'active' ? 'Activos' : 'Histórico'}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 font-medium">Nombre</th>
                                <th className="px-6 py-3 font-medium">Email</th>
                                <th className="px-6 py-3 font-medium">Teléfono</th>
                                <th className="px-6 py-3 font-medium">Cargo</th>
                                <th className="px-6 py-3 font-medium">Inicio</th>
                                <th className="px-6 py-3 font-medium">Duración</th>
                                <th className="px-6 py-3 font-medium">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-12">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-12 text-red-500 text-sm">{error}</td>
                                </tr>
                            ) : records.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-12 text-gray-400 italic">
                                        No se encontraron registros.
                                    </td>
                                </tr>
                            ) : (
                                records.map((r, i) => (
                                    <tr key={`${r.id}-${i}`} className={`border-b ${r.status === 'historical' ? 'bg-gray-50/50 text-gray-400' : 'hover:bg-gray-50'}`}>
                                        <td className="px-6 py-3 font-medium text-gray-900">
                                            {r.nombres} {r.apellidos}
                                        </td>
                                        <td className="px-6 py-3">{r.email || '—'}</td>
                                        <td className="px-6 py-3">{r.telefono || '—'}</td>
                                        <td className="px-6 py-3">
                                            {r.cargo ? (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                                                    {r.cargo}
                                                </span>
                                            ) : '—'}
                                        </td>
                                        <td className="px-6 py-3 whitespace-nowrap">
                                            {new Date(r.started_at).toLocaleDateString('es-DO')}
                                        </td>
                                        <td className="px-6 py-3">{formatDuration(r.started_at, r.ended_at)}</td>
                                        <td className="px-6 py-3">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                                                r.status === 'active'
                                                    ? 'bg-green-100 text-green-800 border-green-200'
                                                    : 'bg-gray-100 text-gray-500 border-gray-200'
                                            }`}>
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
                            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" disabled={page >= lastPage} onClick={() => setPage(p => p + 1)}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
