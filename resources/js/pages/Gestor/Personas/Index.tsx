import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { 
    Search, Plus, Edit, Trash2, CheckCircle, XCircle, 
    ChevronDown, ChevronUp, Briefcase, Calendar, UserCheck, Users, Heart,
    Shield, Key, X, Lock, Church, GraduationCap, RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MentoriaModal from './Partials/MentoriaModal';
import DiscipuladoModal from './Partials/DiscipuladoModal';
import AfiModal from './Partials/AfiModal';
import MinisteriosModal from './Partials/MinisteriosModal';
import ProfesorModal from './Partials/ProfesorModal';

interface Pastor {
    id: number;
    nombres: string;
    apellidos: string;
    cargo: string | null;
}

interface MiembroFamilia {
    id: number;
    nombres: string;
    apellidos: string;
    email: string | null;
    telefono: string | null;
    pivot: {
        rol: string;
    };
}

interface Familia {
    id: number;
    nombre: string;
    personas: MiembroFamilia[];
}

interface SpatieRole {
    id: number;
    name: string;
}

interface AppUser {
    id: number;
    name: string;
    email: string;
    activo: boolean;
    roles: SpatieRole[];
}

interface DiscipuladoHistorialItem {
    id: number;
    tutor_anterior_id: number | null;
    tutor_nuevo_id: number | null;
    fecha_cambio: string;
    cambiado_por: { id: number; name: string } | null;
    motivo: string | null;
    tutor_anterior?: { id: number; nombres: string; apellidos: string } | null;
    tutor_nuevo?: { id: number; nombres: string; apellidos: string } | null;
}

interface Persona {
    id: number;
    nombres: string;
    apellidos: string;
    email: string | null;
    telefono: string | null;
    profesion: string | null;
    cargo: string | null;
    bautismo_agua: boolean;
    fecha_bautismo_agua: string | null;
    bautismo_espiritu: boolean;
    se_congrega: boolean;
    dates_milestone: boolean;
    pastor: Pastor | null;
    familias: Familia[];
    user: AppUser | null;
    historial_discipulado?: DiscipuladoHistorialItem[];
    ministerios_activos?: Array<{ id: number; nombre: string; pivot?: { rol: string; leaved_at: string | null } }>;
    afi_inscripciones?: Array<{ id: number; level: { name_es: string; color_token: string | null } | null; cohorte: { nombre: string } | null; joined_at: string; is_premium: boolean }>;
    cohortes_profesor?: Array<{ id: number; nombre: string; level: { name_es: string; color_token: string | null } | null; activa: boolean; seccion: string | null; estudiantes_count: number }>;
    discipulos_count?: number;
}

interface PaginationProps {
    data: Persona[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function Index({ personas, filters, roles, cargos }: { personas: PaginationProps, filters: { search?: string }, roles: Array<{ id: number, name: string }>, cargos: Array<string> }) {
    const { auth } = usePage().props as any;
    const currentUser = auth?.user;
    // Permission-based gating: replaces the previous isSuperAdmin role check.
    // Anyone with `gestionar_cargos` (including superadmin via Gate::before) sees
    // the cargo assignment action.
    const canManageCargos = currentUser?.permissions?.includes('gestionar_cargos') ?? false;
    const canViewDiscipulado = currentUser?.permissions?.includes('gestionar_discipulado') ?? false;
    const canViewMinisterios = currentUser?.permissions?.includes('ver_ministerios') ?? false;
    const canViewAfi = currentUser?.permissions?.includes('ver_afi') ?? false;
    // Solo el superadmin root (admin@bpb.com) puede resetear contraseñas de otros usuarios
    const isSuperAdmin = auth?.user?.email === 'admin@bpb.com' || auth?.user?.roles?.some((r: any) => r.name === 'superadmin');

    const [search, setSearch] = useState(filters.search || '');
    const [expandedPersonaId, setExpandedPersonaId] = useState<number | null>(null);

    // Modales de Cargo y Acceso
    const [isCargoModalOpen, setIsCargoModalOpen] = useState(false);
    const [selectedPersonaForCargo, setSelectedPersonaForCargo] = useState<Persona | null>(null);
    const [cargoValue, setCargoValue] = useState<string>('');

    const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
    const [selectedPersonaForAccess, setSelectedPersonaForAccess] = useState<Persona | null>(null);
    const [accessEmail, setAccessEmail] = useState<string>('');
    const [accessPassword, setAccessPassword] = useState<string>('');
    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [accessError, setAccessError] = useState<string | null>(null);
    const [accessProcessing, setAccessProcessing] = useState(false);

    // Modal de Confirmación Estilizado de Habilitar/Deshabilitar (Un solo clic)
    const [isToggleConfirmModalOpen, setIsToggleConfirmModalOpen] = useState(false);
    const [selectedPersonaForToggle, setSelectedPersonaForToggle] = useState<Persona | null>(null);

    const [mentoriaModalPersona, setMentoriaModalPersona] = useState<{ id: number; nombre: string } | null>(null);
    const [discipuladoModalPersona, setDiscipuladoModalPersona] = useState<{ id: number; nombre: string } | null>(null);
    const [afiModalPersona, setAfiModalPersona] = useState<{ id: number; nombre: string } | null>(null);
    const [ministeriosModalPersona, setMinisteriosModalPersona] = useState<{ id: number; nombre: string } | null>(null);
    const [profesorModalPersona, setProfesorModalPersona] = useState<{ id: number; nombre: string } | null>(null);
    const [resetPwPersona, setResetPwPersona] = useState<Persona | null>(null);
    const [resetPw, setResetPw] = useState('');
    const [resetPwConfirm, setResetPwConfirm] = useState('');
    const [resetPwProcessing, setResetPwProcessing] = useState(false);
    const [resetPwError, setResetPwError] = useState<string | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(route('gestor.personas.index'), { search }, { preserveState: true });
    };

    const handleDelete = (id: number) => {
        if (confirm('¿Estás seguro de que deseas eliminar esta persona?')) {
            router.delete(route('gestor.personas.destroy', id));
        }
    };

    const toggleExpand = (id: number) => {
        setExpandedPersonaId(prev => prev === id ? null : id);
    };

    const openCargoModal = (persona: Persona) => {
        setSelectedPersonaForCargo(persona);
        setCargoValue(persona.cargo || '');
        setIsCargoModalOpen(true);
    };

    const openAccessModal = (persona: Persona) => {
        setSelectedPersonaForAccess(persona);
        setAccessEmail(persona.user ? persona.user.email : (persona.email || ''));
        setAccessPassword('');
        setSelectedRoles(persona.user ? persona.user.roles.map(r => r.name) : []);
        setAccessError(null);
        setIsAccessModalOpen(true);
    };

    const openToggleConfirmModal = (persona: Persona) => {
        setSelectedPersonaForToggle(persona);
        setIsToggleConfirmModalOpen(true);
    };

    const handleConfirmToggleAccess = () => {
        if (!selectedPersonaForToggle || !selectedPersonaForToggle.user) return;
        
        setAccessProcessing(true);
        router.patch(route('gestor.personas.usuario.toggle', selectedPersonaForToggle.id), {}, {
            onSuccess: () => {
                setIsToggleConfirmModalOpen(false);
                setSelectedPersonaForToggle(null);
                setAccessProcessing(false);
            },
            onError: (errors) => {
                setAccessError(Object.values(errors).join(', '));
                setAccessProcessing(false);
            }
        });
    };

    const handleUpdateCargo = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPersonaForCargo) return;

        router.put(route('gestor.personas.cargo.update', selectedPersonaForCargo.id), {
            cargo: cargoValue || null
        }, {
            onSuccess: () => {
                setIsCargoModalOpen(false);
                setSelectedPersonaForCargo(null);
            }
        });
    };

    const handleSaveAccess = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPersonaForAccess) return;

        setAccessProcessing(true);
        setAccessError(null);

        const isUpdating = !!selectedPersonaForAccess.user;

        if (isUpdating) {
            router.put(route('gestor.personas.usuario.update', selectedPersonaForAccess.id), {
                email: accessEmail,
                password: accessPassword || null,
                roles: selectedRoles
            }, {
                onSuccess: () => {
                    setIsAccessModalOpen(false);
                    setSelectedPersonaForAccess(null);
                    setAccessEmail('');
                    setAccessPassword('');
                    setAccessProcessing(false);
                },
                onError: (errors) => {
                    setAccessError(Object.values(errors).join(', '));
                    setAccessProcessing(false);
                }
            });
        } else {
            router.post(route('gestor.personas.usuario.store', selectedPersonaForAccess.id), {
                email: accessEmail,
                password: accessPassword,
                roles: selectedRoles
            }, {
                onSuccess: () => {
                    setIsAccessModalOpen(false);
                    setSelectedPersonaForAccess(null);
                    setAccessEmail('');
                    setAccessPassword('');
                    setAccessProcessing(false);
                },
                onError: (errors) => {
                    setAccessError(Object.values(errors).join(', '));
                    setAccessProcessing(false);
                }
            });
        }
    };

    const handleToggleAccess = () => {
        if (!selectedPersonaForAccess || !selectedPersonaForAccess.user) return;
        
        const isActivating = !selectedPersonaForAccess.user.activo;
        const confirmMsg = isActivating 
            ? `¿Estás seguro de que deseas habilitar el acceso de usuario de ${selectedPersonaForAccess.nombres}?`
            : `¿Estás seguro de que deseas deshabilitar el acceso de usuario de ${selectedPersonaForAccess.nombres}?`;
            
        if (confirm(confirmMsg)) {
            setAccessProcessing(true);
            router.patch(route('gestor.personas.usuario.toggle', selectedPersonaForAccess.id), {}, {
                onSuccess: () => {
                    setIsAccessModalOpen(false);
                    setSelectedPersonaForAccess(null);
                    setAccessProcessing(false);
                },
                onError: (errors) => {
                    setAccessError(Object.values(errors).join(', '));
                    setAccessProcessing(false);
                }
            });
        }
    };

    const getCargoBadge = (cargo: string | null) => {
        if (!cargo) return null;

        // Cargos are now free-form values from the `cargos_mentores` table —
        // they are decoupled from Spatie role names. We render them with a
        // neutral color since they are no longer mapped to a fixed palette.
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-indigo-50 text-indigo-700 border-indigo-200">
                {cargo}
            </span>
        );
    };

    // Role badge palette: maps each canonical system role to its color pair.
    // The same map is reused in the desktop table, mobile card, and the
    // expanded detail panel so the visual language is consistent.
    const ROLE_COLORS: Record<string, string> = {
        superadmin: 'bg-amber-100 text-amber-800',
        admin: 'bg-purple-100 text-purple-800',
        profesor: 'bg-blue-100 text-blue-800',
        estudiante: 'bg-slate-100 text-slate-800',
    };

    const getRoleBadge = (roleName: string) => {
        const style = ROLE_COLORS[roleName] ?? 'bg-gray-100 text-gray-700';
        return (
            <span
                key={roleName}
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${style}`}
            >
                {roleName}
            </span>
        );
    };

    const renderRoleBadges = (persona: Persona) => {
        if (!persona.user || !persona.user.roles || persona.user.roles.length === 0) {
            return null;
        }
        return (
            <div className="inline-flex flex-wrap items-center gap-1">
                {persona.user.roles.map((r) => getRoleBadge(r.name))}
            </div>
        );
    };

    return (
        <GestorLayout>
            <Head title="Personas - Gestor BPB" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Directorio de Personas</h1>
                    <p className="text-gray-500 mt-1">Gestiona los miembros de la congregación.</p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <form onSubmit={handleSearch} className="relative flex-1 md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <Input
                            type="search"
                            placeholder="Buscar persona..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10 w-full"
                        />
                    </form>
                    <Link href={route('gestor.personas.create')}>
                        <Button className="flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            <span className="hidden sm:inline">Nueva Persona</span>
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Vista Móvil (Tarjetas) */}
            <div className="md:hidden space-y-4 mb-6">
                {personas.data.map((persona: Persona) => (
                    <div 
                        key={persona.id} 
                        onClick={() => toggleExpand(persona.id)}
                        className={`bg-white p-4 rounded-xl shadow-sm border transition-all duration-200 cursor-pointer select-none flex flex-col gap-3 ${
                            expandedPersonaId === persona.id ? 'ring-2 ring-blue-500/20 border-blue-500' : 'border-gray-100 hover:border-gray-200'
                        }`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-semibold text-gray-900 flex flex-wrap items-center gap-1.5">
                                    {persona.nombres} {persona.apellidos}
                                    {expandedPersonaId === persona.id ? (
                                        <ChevronUp className="h-4 w-4 text-gray-400" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4 text-gray-400" />
                                    )}
                                    {persona.cargo && getCargoBadge(persona.cargo)}
                                    {renderRoleBadges(persona)}
                                    {persona.user && (
                                        <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[9px] font-semibold ${
                                            persona.user.activo 
                                                ? 'text-green-700 bg-green-50 border-green-200' 
                                                : 'text-red-700 bg-red-50 border-red-200'
                                        }`} title={persona.user.activo ? 'Acceso habilitado' : 'Acceso deshabilitado (Inactivo)'}>
                                            {persona.user.activo ? <Key className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                                            {persona.user.activo ? ' Acceso' : ' Bloqueado'}
                                        </span>
                                    )}
                                </h3>
                                <p className="text-sm text-gray-500">{persona.email || 'Sin email'}</p>
                                <p className="text-sm text-gray-500">{persona.telefono || 'Sin teléfono'}</p>
                            </div>
                            <div className="flex flex-wrap gap-1" onClick={(e) => e.stopPropagation()}>
                                {canManageCargos && !(persona.email === 'admin@bpb.com' || (persona.user && persona.user.email === 'admin@bpb.com')) && (
                                    <Button 
                                        variant="outline" 
                                        size="icon" 
                                        title="Asignar Cargo Eclesiástico"
                                        onClick={() => openCargoModal(persona)}
                                        className="h-8 w-8 text-purple-600 border-purple-200 hover:bg-purple-50"
                                    >
                                        <Shield className="h-4 w-4" />
                                    </Button>
                                )}
                                {isSuperAdmin && persona.user && (
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    title="Resetear Contraseña"
                                    onClick={() => { setResetPwPersona(persona); setResetPw(''); setResetPwConfirm(''); setResetPwError(null); }}
                                    className="h-8 w-8 text-orange-600 border-orange-200 hover:bg-orange-50"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                </Button>
                                )}
                                {persona.user ? (
                                    <>
                                        {persona.user.activo && persona.user.email !== 'admin@bpb.com' && (
                                            <Button 
                                                variant="outline" 
                                                size="icon" 
                                                title="Deshabilitar Acceso"
                                                onClick={() => openToggleConfirmModal(persona)}
                                                className="h-8 w-8 text-amber-600 border-amber-200 hover:bg-amber-50"
                                            >
                                                <Lock className="h-4 w-4" />
                                            </Button>
                                        )}
                                        <Button 
                                            variant="outline" 
                                            size="icon" 
                                            title="Gestionar Acceso y Contraseña"
                                            onClick={() => openAccessModal(persona)}
                                            className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50"
                                        >
                                            <Key className="h-4 w-4" />
                                        </Button>
                                    </>
                                ) : (
                                    <Button 
                                        variant="outline" 
                                        size="icon" 
                                        title="Crear Acceso de Usuario"
                                        onClick={() => openAccessModal(persona)}
                                        className="h-8 w-8 text-green-600 border-green-200 hover:bg-green-50"
                                    >
                                        <Key className="h-4 w-4" />
                                    </Button>
                                )}
                                <Link href={route('gestor.personas.edit', persona.id)}>
                                    <Button variant="outline" size="icon" className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                </Link>
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    onClick={() => handleDelete(persona.id)}
                                    className="h-8 w-8 text-red-600 border-red-200 hover:bg-red-50"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm mt-2 border-t pt-2">
                            <div className="flex items-center gap-1">
                                <span className="text-gray-600">Se Congrega:</span>
                                {persona.se_congrega ? <CheckCircle className="h-4 w-4 text-green-500"/> : <XCircle className="h-4 w-4 text-gray-300"/>}
                            </div>
                            <div className="flex items-center gap-1">
                                <span className="text-gray-600">Bautizado:</span>
                                {persona.bautismo_agua ? <CheckCircle className="h-4 w-4 text-blue-500"/> : <XCircle className="h-4 w-4 text-gray-300"/>}
                            </div>
                        </div>

                        {/* Panel Expandido en Móvil */}
                        {expandedPersonaId === persona.id && (
                            <div className="mt-3 pt-3 border-t border-gray-100 space-y-4 text-xs" onClick={(e) => e.stopPropagation()}>
                                {/* Info General */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <Briefcase className="h-3.5 w-3.5 text-slate-500" />
                                        Información General
                                    </span>
                                    <div className="grid grid-cols-2 gap-2 text-gray-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                        <p><span className="font-medium text-gray-500">Cargo:</span> {persona.cargo || 'Ninguno (Congregante)'}</p>
                                        <p><span className="font-medium text-gray-500">Profesión:</span> {persona.profesion || 'N/E'}</p>
                                        <p><span className="font-medium text-gray-500">Teléfono:</span> {persona.telefono || 'N/E'}</p>
                                        <p className="col-span-2 truncate"><span className="font-medium text-gray-500">Email:</span> {persona.email || 'N/E'}</p>
                                    </div>
                                </div>

                                {/* Estatus Espiritual */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <Heart className="h-3.5 w-3.5 text-rose-500" />
                                        Información Espiritual
                                    </span>
                                    <div className="space-y-1.5 text-gray-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Asiste Regularmente:</span>
                                            <span className="font-medium text-gray-800">{persona.se_congrega ? 'Sí' : 'No'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Bautizado en Agua:</span>
                                            <span className="font-medium text-gray-800">
                                                {persona.bautismo_agua ? 'Sí' : 'No'}
                                                {persona.bautismo_agua && persona.fecha_bautismo_agua && ` (${new Date(persona.fecha_bautismo_agua).toLocaleDateString('es-ES', { year: 'numeric', month: 'numeric', day: 'numeric' })})`}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Bautismo del Espíritu:</span>
                                            <span className="font-medium text-gray-800">{persona.bautismo_espiritu ? 'Sí' : 'No'}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Profesor */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <Briefcase className="h-3.5 w-3.5 text-amber-600" />
                                        Profesor
                                    </span>
                                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-gray-600">
                                        {persona.cohortes_profesor && persona.cohortes_profesor.length > 0 ? (
                                            (() => {
                                                const c = persona.cohortes_profesor[0];
                                                return (
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-medium text-gray-700">{c.nombre}</p>
                                                        <p className="text-[10px] text-gray-400">{c.level?.name_es}{c.seccion ? ` · Sección ${c.seccion}` : ''}</p>
                                                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${c.activa ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                            {c.activa ? 'Activo' : 'Histórico'}
                                                        </span>
                                                    </div>
                                                );
                                            })()
                                        ) : (
                                            <p className="text-xs text-gray-400 italic text-center">Sin cohortes asignadas</p>
                                        )}
                                    </div>
                                    {canViewAfi && (
                                    <button
                                        onClick={() => setProfesorModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                        className="mt-2 text-xs text-amber-600 hover:text-amber-800 font-medium flex items-center gap-1"
                                    >
                                        Ver más →
                                    </button>
                                    )}
                                </div>

                                {/* AFI */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
                                        AFI
                                    </span>
                                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-gray-600">
                                        {persona.afi_inscripciones && persona.afi_inscripciones.length > 0 ? (
                                            (() => {
                                                const afi = persona.afi_inscripciones[0];
                                                const nivelColor = afi.level?.color_token;
                                                return (
                                                    <div className="space-y-1">
                                                        <div className="flex items-center justify-between text-xs">
                                                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                                nivelColor === 'green' ? 'bg-bpb-green/15 text-bpb-green-dark' :
                                                                nivelColor === 'yellow' ? 'bg-bpb-yellow/20 text-bpb-yellow-dark' :
                                                                'bg-gray-100 text-gray-700'
                                                            }`}>
                                                                {afi.level?.name_es ?? 'AFI'}
                                                            </span>
                                                            {afi.is_premium && <span className="text-amber-500" title="Premium">★</span>}
                                                        </div>
                                                        <p className="text-xs text-gray-500">{afi.cohorte?.nombre}</p>
                                                        <p className="text-[10px] text-gray-400">Desde {new Date(afi.joined_at).toLocaleDateString('es-DO')}</p>
                                                    </div>
                                                );
                                            })()
                                        ) : (
                                            <p className="text-xs text-gray-400 italic text-center">Sin inscripción en AFI</p>
                                        )}
                                    </div>
                                    {canViewAfi && (
                                        <button onClick={() => setAfiModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                            className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
                                            Ver más →
                                        </button>
                                    )}
                                </div>

                                {/* Ministerios */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <Church className="h-3.5 w-3.5 text-blue-600" />
                                        Ministerios
                                    </span>
                                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-gray-600">
                                        {persona.ministerios_activos && persona.ministerios_activos.length > 0 ? (
                                            <div className="space-y-1.5">
                                                {persona.ministerios_activos.map((m: any) => (
                                                    <div key={m.id} className="flex items-center justify-between text-xs">
                                                        <span className="font-medium text-gray-700">{m.nombre}</span>
                                                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                                            m.pivot?.rol === 'administrador'
                                                                ? 'bg-amber-100 text-amber-700'
                                                                : 'bg-blue-100 text-blue-700'
                                                        }`}>
                                                            {m.pivot?.rol === 'administrador' ? 'Admin' : 'Miembro'}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-gray-400 italic text-center">Sin ministerios activos</p>
                                        )}
                                    </div>
                                    {canViewMinisterios && (
                                        <button
                                            onClick={() => setMinisteriosModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                            className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                                        >
                                            Ver más →
                                        </button>
                                    )}
                                </div>

                                {/* Mentoría — a cuántos tutorea esta persona */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <Users className="h-3.5 w-3.5 text-purple-500" />
                                        Mentoría / Liderazgo
                                    </span>
                                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-gray-600 text-center">
                                        <p className="text-lg font-bold text-purple-700">
                                            {persona.discipulos_count ?? 0}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            persona{(persona.discipulos_count ?? 0) === 1 ? '' : 's'} a cargo
                                        </p>
                                    </div>
                                    {canViewDiscipulado && (
                                        <button
                                            onClick={() => setMentoriaModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                            className="mt-2 text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
                                        >
                                            Ver más →
                                        </button>
                                    )}
                                </div>

                                {/* Discipulado — tutor actual o último que tuvo */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <UserCheck className="h-3.5 w-3.5 text-green-600" />
                                        Discipulado
                                    </span>
                                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-2 text-gray-600">
                                        {persona.pastor ? (
                                            <>
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-700">
                                                            {persona.pastor.nombres} {persona.pastor.apellidos}
                                                        </p>
                                                        {persona.pastor.cargo && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 mt-0.5">
                                                                {persona.pastor.cargo}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                {persona.historial_discipulado && persona.historial_discipulado.length > 0 && (() => {
                                                    const lastAssignment = persona.historial_discipulado.find(h => h.tutor_nuevo_id === persona.pastor?.id);
                                                    if (lastAssignment) {
                                                        const days = Math.floor((Date.now() - new Date(lastAssignment.fecha_cambio).getTime()) / (1000*60*60*24));
                                                        const months = Math.floor(days / 30);
                                                        const remainingDays = days % 30;
                                                        return (
                                                            <p className="text-xs text-gray-500">
                                                                🕒 {months > 0 ? `${months} meses, ` : ''}{remainingDays} días con este tutor
                                                            </p>
                                                        );
                                                    }
                                                    return null;
                                                })()}
                                            </>
                                        ) : persona.historial_discipulado && persona.historial_discipulado.length > 0 ? (
                                            (() => {
                                                const ultimoTutor = persona.historial_discipulado[0]?.tutor_nuevo;
                                                return (
                                                    <div>
                                                        <p className="text-xs text-gray-400 mb-1">Sin tutor actual</p>
                                                        {ultimoTutor ? (
                                                            <p className="text-sm font-medium text-gray-400 line-through decoration-gray-300">
                                                                {ultimoTutor.nombres} {ultimoTutor.apellidos}
                                                            </p>
                                                        ) : (
                                                            <p className="text-sm text-gray-400 italic">Sin historial</p>
                                                        )}
                                                        <p className="text-[10px] text-gray-400 mt-0.5">Último tutor registrado</p>
                                                    </div>
                                                );
                                            })()
                                        ) : (
                                            <p className="text-sm text-gray-500 italic">Sin tutor asignado</p>
                                        )}

                                        {persona.historial_discipulado && persona.historial_discipulado.length > 0 && (
                                            <div className="mt-2 pt-2 border-t border-slate-200">
                                                <p className="text-xs font-semibold text-gray-600 mb-1">Historial de cambios</p>
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-[10px] text-gray-600">
                                                        <thead>
                                                            <tr className="text-left text-gray-500">
                                                                <th className="pb-1 pr-2">Fecha</th>
                                                                <th className="pb-1 pr-2">Anterior</th>
                                                                <th className="pb-1 pr-2">Nuevo</th>
                                                                <th className="pb-1">Por</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {persona.historial_discipulado.slice(0, 5).map((h) => (
                                                                <tr key={h.id} className="border-t border-slate-100">
                                                                    <td className="py-1 pr-2 whitespace-nowrap">
                                                                        {new Date(h.fecha_cambio).toLocaleDateString('es-DO')}
                                                                    </td>
                                                                    <td className="py-1 pr-2">
                                                                        {h.tutor_anterior ? `${h.tutor_anterior.nombres} ${h.tutor_anterior.apellidos}` : '—'}
                                                                    </td>
                                                                    <td className="py-1 pr-2">
                                                                        {h.tutor_nuevo ? `${h.tutor_nuevo.nombres} ${h.tutor_nuevo.apellidos}` : '—'}
                                                                    </td>
                                                                    <td className="py-1">
                                                                        {h.cambiado_por?.name || 'Sistema'}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}
                                        {canViewDiscipulado && (
                                            <button
                                                onClick={() => setDiscipuladoModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                                className="mt-2 text-xs text-green-600 hover:text-green-800 font-medium flex items-center gap-1 w-full justify-center"
                                            >
                                                Ver más →
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Acceso al Sistema */}
                                {persona.user && (
                                    <div>
                                        <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                            <Shield className="h-3.5 w-3.5 text-green-500" />
                                            Acceso de Usuario
                                        </span>
                                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-gray-600 space-y-1">
                                            <p><span className="font-medium text-gray-500">Email:</span> {persona.user.email}</p>
                                            <p><span className="font-medium text-gray-500">Estado:</span> <span className={persona.user.activo ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>{persona.user.activo ? 'Activo' : 'Inactivo'}</span></p>
                                            <p><span className="font-medium text-gray-500">Roles:</span> {persona.user.roles.map(r => r.name).join(', ') || 'Ninguno'}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Familia */}
                                <div>
                                    <span className="font-semibold text-gray-700 block mb-1.5 flex items-center gap-1">
                                        <Users className="h-3.5 w-3.5 text-blue-500" />
                                        Núcleo Familiar
                                    </span>
                                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-gray-600 space-y-2">
                                        {persona.familias && persona.familias.length > 0 ? (
                                            persona.familias.map(familia => (
                                                <div key={familia.id} className="space-y-1">
                                                    <p className="font-bold text-gray-800 text-[11px] border-b border-slate-200/60 pb-0.5">{familia.nombre}</p>
                                                    <ul className="space-y-1 pl-1">
                                                        {familia.personas.map(miembro => (
                                                            <li key={miembro.id} className="flex justify-between items-center text-[10px]">
                                                                <span className={miembro.id === persona.id ? 'font-medium text-blue-600' : 'text-gray-700'}>
                                                                    {miembro.nombres} {miembro.apellidos}
                                                                </span>
                                                                <span className="capitalize bg-slate-200/80 text-slate-600 px-1.5 py-0.25 rounded font-medium text-[9px]">
                                                                    {miembro.pivot.rol}
                                                                </span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="italic text-gray-400 text-center py-1">Sin núcleo familiar asociado</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                {personas.data.length === 0 && (
                    <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-dashed">
                        No se encontraron personas.
                    </div>
                )}
            </div>

            {/* Vista Desktop (Tabla) */}
            <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="w-10 px-4 py-4"></th>
                                <th className="px-6 py-4 font-medium">Nombre Completo</th>
                                <th className="px-6 py-4 font-medium">Contacto</th>
                                <th className="px-6 py-4 font-medium text-center">Bautizado</th>
                                <th className="px-6 py-4 font-medium text-center">Congrega</th>
                                <th className="px-6 py-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {personas.data.map((persona: Persona) => (
                                <React.Fragment key={persona.id}>
                                    <tr 
                                        className={`border-b transition-colors cursor-pointer select-none ${
                                            expandedPersonaId === persona.id ? 'bg-slate-50/70 hover:bg-slate-50' : 'hover:bg-gray-50'
                                        }`}
                                        onClick={() => toggleExpand(persona.id)}
                                    >
                                        <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-gray-400 hover:bg-gray-100 rounded-full"
                                                onClick={() => toggleExpand(persona.id)}
                                            >
                                                {expandedPersonaId === persona.id 
                                                    ? <ChevronUp className="h-4 w-4 text-gray-600" /> 
                                                    : <ChevronDown className="h-4 w-4 text-gray-600" />
                                                }
                                            </Button>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            <div className="flex items-center gap-2">
                                                <span>{persona.nombres} {persona.apellidos}</span>
                                                {persona.cargo && getCargoBadge(persona.cargo)}
                                                {renderRoleBadges(persona)}
                                                {persona.user && (
                                                    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[9px] font-semibold ${
                                                        persona.user.activo 
                                                            ? 'text-green-700 bg-green-50 border-green-200' 
                                                            : 'text-red-700 bg-red-50 border-red-200'
                                                    }`} title={persona.user.activo ? 'Acceso habilitado' : 'Acceso deshabilitado (Inactivo)'}>
                                                        {persona.user.activo ? <Key className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                                                        {persona.user.activo ? ' Acceso' : ' Bloqueado'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span>{persona.email || 'Sin email'}</span>
                                                <span className="text-xs text-gray-400">{persona.telefono || 'Sin teléfono'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {persona.bautismo_agua 
                                                ? <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Sí</span>
                                                : <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">No</span>
                                            }
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {persona.se_congrega 
                                                ? <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Sí</span>
                                                : <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">No</span>
                                            }
                                        </td>
                                        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex justify-end gap-1.5">
                                                {canManageCargos && !(persona.email === 'admin@bpb.com' || (persona.user && persona.user.email === 'admin@bpb.com')) && (
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        title="Asignar Cargo Eclesiástico"
                                                        onClick={() => openCargoModal(persona)}
                                                        className="h-8 w-8 text-purple-600 hover:text-purple-800 hover:bg-purple-50"
                                                    >
                                                        <Shield className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                {isSuperAdmin && persona.user && (
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    title="Resetear Contraseña"
                                                    onClick={() => { setResetPwPersona(persona); setResetPw(''); setResetPwConfirm(''); setResetPwError(null); }}
                                                    className="h-8 w-8 text-orange-600 hover:text-orange-800 hover:bg-orange-50"
                                                >
                                                    <RotateCcw className="h-4 w-4" />
                                                </Button>
                                                )}
                                                {persona.user ? (
                                                    persona.user.activo ? (
                                                        !(persona.user.email === 'admin@bpb.com') ? (
                                                            <Button 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                title="Deshabilitar Acceso"
                                                                onClick={() => openToggleConfirmModal(persona)}
                                                                className="h-8 w-8 text-amber-600 hover:text-amber-800 hover:bg-amber-50"
                                                            >
                                                                <Lock className="h-4 w-4" />
                                                            </Button>
                                                        ) : (
                                                            <Button 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                title="Gestionar Acceso"
                                                                onClick={() => openAccessModal(persona)}
                                                                className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                                            >
                                                                <Key className="h-4 w-4" />
                                                            </Button>
                                                        )
                                                    ) : (
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon" 
                                                            title="Habilitar Acceso"
                                                            onClick={() => openToggleConfirmModal(persona)}
                                                            className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                            <Key className="h-4 w-4" />
                                                        </Button>
                                                    )
                                                ) : (
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        title="Crear Acceso de Usuario"
                                                        onClick={() => openAccessModal(persona)}
                                                        className="h-8 w-8 text-green-600 hover:text-green-800 hover:bg-green-50"
                                                    >
                                                        <Key className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                <Link href={route('gestor.personas.edit', persona.id)}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    onClick={() => handleDelete(persona.id)}
                                                    className="h-8 w-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>

                                    {/* Detalle Desplegable en Desktop */}
                                    {expandedPersonaId === persona.id && (
                                        <tr className="bg-slate-50/50 border-b">
                                            <td colSpan={6} className="px-6 py-6" onClick={(e) => e.stopPropagation()}>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                                    {/* Info General */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <Briefcase className="h-4 w-4 text-slate-500" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">Información General</h4>
                                                        </div>
                                                        <div className="text-xs space-y-2 text-gray-600">
                                                            <p><span className="font-medium text-gray-800">Cargo:</span> {persona.cargo || 'Ninguno (Congregante)'}</p>
                                                            <p><span className="font-medium text-gray-800">Profesión:</span> {persona.profesion || 'No registrada'}</p>
                                                            <p><span className="font-medium text-gray-800">Teléfono:</span> {persona.telefono || 'No registrado'}</p>
                                                            <p className="truncate"><span className="font-medium text-gray-800">Email:</span> {persona.email || 'No registrado'}</p>
                                                        </div>
                                                    </div>

                                                    {/* Info Espiritual */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <Heart className="h-4 w-4 text-rose-500" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">Estatus Espiritual</h4>
                                                        </div>
                                                        <div className="text-xs space-y-2 text-gray-600">
                                                            <div className="flex items-center justify-between">
                                                                <span className="font-medium text-gray-800">Se Congrega:</span>
                                                                {persona.se_congrega 
                                                                    ? <span className="inline-flex items-center text-green-700 bg-green-50 px-2 py-0.5 rounded-full font-medium text-[10px]">Sí (Frecuente)</span>
                                                                    : <span className="inline-flex items-center text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full font-medium text-[10px]">No (Ocasional)</span>
                                                                }
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <span className="font-medium text-gray-800">Bautizado en Agua:</span>
                                                                {persona.bautismo_agua 
                                                                    ? <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full font-medium text-[10px]">Sí</span>
                                                                    : <span className="text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full font-medium text-[10px]">No</span>
                                                                }
                                                            </div>
                                                            {persona.bautismo_agua && persona.fecha_bautismo_agua && (
                                                                <p className="text-[10px] text-gray-400 flex items-center gap-1 pl-1">
                                                                    <Calendar className="h-3 w-3 text-gray-400" />
                                                                    Fecha: {new Date(persona.fecha_bautismo_agua).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                                </p>
                                                            )}
                                                            <div className="flex items-center justify-between">
                                                                <span className="font-medium text-gray-800">Bautismo del Espíritu:</span>
                                                                {persona.bautismo_espiritu 
                                                                    ? <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-medium text-[10px]">Sí</span>
                                                                    : <span className="text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full font-medium text-[10px]">No</span>
                                                                }
                                                            </div>
                                                        </div>
                                                    </div>


                                                    {/* Profesor */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <Briefcase className="h-4 w-4 text-amber-600" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">Profesor</h4>
                                                        </div>
                                                        <div className="text-xs text-gray-600 flex-1">
                                                            {persona.cohortes_profesor && persona.cohortes_profesor.length > 0 ? (
                                                                (() => {
                                                                    const c = persona.cohortes_profesor[0];
                                                                    return (
                                                                        <div className="space-y-1.5">
                                                                            <p className="font-medium text-gray-700">{c.nombre}</p>
                                                                            <p className="text-gray-400">{c.level?.name_es}{c.seccion ? ` · Sección ${c.seccion}` : ''}</p>
                                                                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${c.activa ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                                                {c.activa ? 'Activo' : 'Histórico'}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })()
                                                            ) : (
                                                                <p className="italic text-gray-400 text-center py-2">Sin cohortes asignadas</p>
                                                            )}
                                                        </div>
                                                        {canViewAfi && (
                                                        <button
                                                            onClick={() => setProfesorModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                                            className="text-xs text-amber-600 hover:text-amber-800 font-medium flex items-center gap-1 mt-1"
                                                        >
                                                            Ver más →
                                                        </button>
                                                        )}
                                                    </div>

                                                    {/* AFI */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <GraduationCap className="h-4 w-4 text-indigo-600" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">AFI — Escuela de Formación</h4>
                                                        </div>
                                                        <div className="text-xs text-gray-600 flex-1">
                                                            {persona.afi_inscripciones && persona.afi_inscripciones.length > 0 ? (
                                                                (() => {
                                                                    const afi = persona.afi_inscripciones[0];
                                                                    const nivelColor = afi.level?.color_token;
                                                                    return (
                                                                        <div className="space-y-2">
                                                                            <div className="flex items-center justify-between">
                                                                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                                                    nivelColor === 'green' ? 'bg-bpb-green/15 text-bpb-green-dark' :
                                                                                    nivelColor === 'yellow' ? 'bg-bpb-yellow/20 text-bpb-yellow-dark' :
                                                                                    'bg-gray-100 text-gray-700'
                                                                                }`}>
                                                                                    {afi.level?.name_es ?? 'AFI'}
                                                                                </span>
                                                                                {afi.is_premium && <span className="text-amber-500 text-xs">★ Premium</span>}
                                                                            </div>
                                                                            <p className="font-medium text-gray-700">{afi.cohorte?.nombre}</p>
                                                                            <p className="text-gray-400">Ingreso: {new Date(afi.joined_at).toLocaleDateString('es-DO')}</p>
                                                                        </div>
                                                                    );
                                                                })()
                                                            ) : (
                                                                <p className="italic text-gray-400 text-center py-2">Sin inscripción en AFI</p>
                                                            )}
                                                        </div>
                                                        {canViewAfi && (
                                                            <button
                                                                onClick={() => setAfiModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                                                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 mt-1"
                                                            >
                                                                Ver más →
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Ministerios */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <Church className="h-4 w-4 text-blue-600" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">Ministerios</h4>
                                                        </div>
                                                        <div className="text-xs text-gray-600 flex-1">
                                                            {persona.ministerios_activos && persona.ministerios_activos.length > 0 ? (
                                                                <div className="space-y-2">
                                                                    {persona.ministerios_activos.map((m: any) => (
                                                                        <div key={m.id} className="flex items-center justify-between">
                                                                            <span className="font-medium text-gray-700 text-xs">{m.nombre}</span>
                                                                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                                                                m.pivot?.rol === 'administrador'
                                                                                    ? 'bg-amber-100 text-amber-700'
                                                                                    : 'bg-blue-100 text-blue-700'
                                                                            }`}>
                                                                                {m.pivot?.rol === 'administrador' ? 'Admin' : 'Miembro'}
                                                                            </span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <p className="italic text-gray-400 text-center py-2">Sin ministerios activos</p>
                                                            )}
                                                        </div>
                                                        {canViewMinisterios && (
                                                            <button
                                                                onClick={() => setMinisteriosModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                                                className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 mt-1"
                                                            >
                                                                Ver más →
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Mentoría — a cuántos tutorea */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <Users className="h-4 w-4 text-purple-500" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">Mentoría / Liderazgo</h4>
                                                        </div>
                                                        <div className="text-xs text-gray-600 flex-1 flex flex-col justify-center items-center">
                                                            <p className="text-2xl font-bold text-purple-700">
                                                                {persona.discipulos_count ?? 0}
                                                            </p>
                                                            <p className="text-[10px] text-gray-400">
                                                                persona{(persona.discipulos_count ?? 0) === 1 ? '' : 's'} a cargo
                                                            </p>
                                                        </div>
                                                        {canViewDiscipulado && (
                                                            <button
                                                                onClick={() => setMentoriaModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                                                className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
                                                            >
                                                                Ver más →
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Discipulado — tutor actual o último que tuvo */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <UserCheck className="h-4 w-4 text-green-600" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">Discipulado</h4>
                                                        </div>
                                                        <div className="text-xs text-gray-600 flex-1 space-y-2">
                                                            {persona.pastor ? (
                                                                <div className="space-y-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <p className="font-semibold text-gray-900">{persona.pastor.nombres} {persona.pastor.apellidos}</p>
                                                                    </div>
                                                                    {persona.pastor.cargo && (
                                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                                            {persona.pastor.cargo}
                                                                        </span>
                                                                    )}
                                                                    {persona.historial_discipulado && persona.historial_discipulado.length > 0 && (() => {
                                                                        const lastAssignment = persona.historial_discipulado.find(h => h.tutor_nuevo_id === persona.pastor?.id);
                                                                        if (lastAssignment) {
                                                                            const days = Math.floor((Date.now() - new Date(lastAssignment.fecha_cambio).getTime()) / (1000*60*60*24));
                                                                            const months = Math.floor(days / 30);
                                                                            const remainingDays = days % 30;
                                                                            return (
                                                                                <p className="text-[11px] text-gray-500">
                                                                                    🕒 {months > 0 ? `${months} meses, ` : ''}{remainingDays} días con este tutor
                                                                                </p>
                                                                            );
                                                                        }
                                                                        return null;
                                                                    })()}
                                                                </div>
                                                            ) : persona.historial_discipulado && persona.historial_discipulado.length > 0 ? (
                                                                (() => {
                                                                    const ultimoTutor = persona.historial_discipulado[0]?.tutor_nuevo;
                                                                    return (
                                                                        <div className="space-y-1">
                                                                            <p className="text-xs text-gray-400">Sin tutor actual</p>
                                                                            {ultimoTutor ? (
                                                                                <p className="font-semibold text-gray-400 line-through decoration-gray-300">
                                                                                    {ultimoTutor.nombres} {ultimoTutor.apellidos}
                                                                                </p>
                                                                            ) : (
                                                                                <p className="text-gray-400 italic">Sin historial</p>
                                                                            )}
                                                                            <p className="text-[10px] text-gray-400">Último tutor registrado</p>
                                                                        </div>
                                                                    );
                                                                })()
                                                            ) : (
                                                                <p className="italic text-gray-400 text-center py-2">Sin tutor asignado</p>
                                                            )}

                                                            {persona.historial_discipulado && persona.historial_discipulado.length > 0 && (
                                                                <div className="pt-2 mt-2 border-t border-gray-100">
                                                                    <p className="font-bold text-gray-800 border-b border-gray-100 pb-0.5 text-[11px] mb-1">Historial de cambios</p>
                                                                    <div className="overflow-x-auto">
                                                                        <table className="w-full text-[10px] text-gray-600">
                                                                            <thead>
                                                                                <tr className="text-left text-gray-500">
                                                                                    <th className="pb-1 pr-2">Fecha</th>
                                                                                    <th className="pb-1 pr-2">Anterior</th>
                                                                                    <th className="pb-1 pr-2">Nuevo</th>
                                                                                    <th className="pb-1">Por</th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                {persona.historial_discipulado.slice(0, 5).map((h) => (
                                                                                    <tr key={h.id} className="border-t border-slate-100">
                                                                                        <td className="py-1 pr-2 whitespace-nowrap">
                                                                                            {new Date(h.fecha_cambio).toLocaleDateString('es-DO')}
                                                                                        </td>
                                                                                        <td className="py-1 pr-2">
                                                                                            {h.tutor_anterior ? `${h.tutor_anterior.nombres} ${h.tutor_anterior.apellidos}` : '—'}
                                                                                        </td>
                                                                                        <td className="py-1 pr-2">
                                                                                            {h.tutor_nuevo ? `${h.tutor_nuevo.nombres} ${h.tutor_nuevo.apellidos}` : '—'}
                                                                                        </td>
                                                                                        <td className="py-1">
                                                                                            {h.cambiado_por?.name || 'Sistema'}
                                                                                        </td>
                                                                                    </tr>
                                                                                ))}
                                                                            </tbody>
                                                                        </table>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {canViewDiscipulado && (
                                                                <button
                                                                    onClick={() => setDiscipuladoModalPersona({ id: persona.id, nombre: `${persona.nombres} ${persona.apellidos}` })}
                                                                    className="text-xs text-green-600 hover:text-green-800 font-medium flex items-center gap-1 w-full justify-center mt-1"
                                                                >
                                                                    Ver más →
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Familia / Usuario */}
                                                    <div className="bg-white p-4 rounded-xl border border-gray-200/60 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                                            <Users className="h-4 w-4 text-blue-500" />
                                                            <h4 className="font-semibold text-gray-800 text-sm">Núcleo Familiar y Acceso</h4>
                                                        </div>
                                                        <div className="text-xs space-y-3 text-gray-600 flex-1 overflow-y-auto max-h-[140px] pr-1 scrollbar-thin">
                                                            <div>
                                                                <p className="font-bold text-gray-800 border-b border-gray-100 pb-0.5 text-[11px] mb-1">Acceso al Sistema</p>
                                                                {persona.user ? (
                                                                    <div className="space-y-1">
                                                                        <p className="text-[10px] text-gray-600 font-medium truncate">
                                                                            Email: <span className="text-green-600 font-bold">{persona.user.email}</span>
                                                                        </p>
                                                                        <p className="text-[10px] text-gray-600 font-medium">
                                                                            Roles: <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">{persona.user.roles.map(r => r.name).join(', ') || 'Ninguno'}</span>
                                                                        </p>
                                                                    </div>
                                                                ) : (
                                                                    <p className="text-[10px] italic text-gray-400">Sin cuenta de acceso activa</p>
                                                                )}
                                                            </div>
                                                            {persona.familias && persona.familias.length > 0 ? (
                                                                persona.familias.map(familia => (
                                                                    <div key={familia.id} className="space-y-1 pt-1 border-t border-gray-50">
                                                                        <p className="font-bold text-gray-800 text-[11px]">{familia.nombre}</p>
                                                                        <ul className="space-y-1 pl-1">
                                                                            {familia.personas.map(miembro => (
                                                                                <li key={miembro.id} className="flex justify-between items-center text-[10px]">
                                                                                    <span className={`${miembro.id === persona.id ? 'font-medium text-blue-600' : 'text-gray-700'}`}>
                                                                                        {miembro.nombres} {miembro.apellidos}
                                                                                    </span>
                                                                                    <span className="capitalize bg-slate-100 text-slate-600 px-1.5 py-0.25 rounded font-medium text-[9px]">
                                                                                        {miembro.pivot.rol}
                                                                                    </span>
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div className="pt-1 border-t border-gray-50">
                                                                    <p className="italic text-gray-400 text-center py-1">Sin núcleo familiar asociado</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                            {personas.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                        No se encontraron personas.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Paginación (compartida) */}
            {personas.links.length > 3 && (
                <div className="flex flex-wrap justify-center gap-1 mb-8">
                    {personas.links.map((link: { url: string | null; label: string; active: boolean }, k: number) => (
                        <Link
                            key={k}
                            href={link.url || '#'}
                            className={`px-3 py-1 text-sm border rounded-md transition-colors ${
                                link.active 
                                    ? 'bg-blue-600 text-white border-blue-600' 
                                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                            } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}

            {/* MODAL DE CARGO ECLESIÁSTICO */}
            {isCargoModalOpen && selectedPersonaForCargo && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200">
                        <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
                            <h3 className="font-bold flex items-center gap-2 text-base">
                                <Shield className="h-5 w-5 text-purple-400" />
                                Asignar Cargo Eclesiástico
                            </h3>
                            <button onClick={() => { setIsCargoModalOpen(false); setSelectedPersonaForCargo(null); }} className="text-gray-400 hover:text-white transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateCargo} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Persona seleccionada</p>
                                <p className="font-semibold text-gray-900">{selectedPersonaForCargo.nombres} {selectedPersonaForCargo.apellidos}</p>
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="modal_cargo">Cargo de la Persona</Label>
                                <select
                                    id="modal_cargo"
                                    value={cargoValue}
                                    onChange={e => setCargoValue(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                    <option value="">Ninguno (Congregante común)</option>
                                    {(cargos ?? []).map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-gray-400 mt-1">
                                    Nota: El cargo es estrictamente informativo dentro del directorio eclesiástico y define los mentores disponibles. La administración del acceso y roles del sistema se realiza por separado.
                                </p>
                            </div>

                            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={() => { setIsCargoModalOpen(false); setSelectedPersonaForCargo(null); }}
                                    className="h-10 px-4"
                                >
                                    Cancelar
                                </Button>
                                <Button 
                                    type="submit" 
                                    className="h-10 bg-purple-600 hover:bg-purple-700 text-white px-5"
                                >
                                    Guardar Cargo
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL DE GESTIÓN DE ACCESO (USUARIO) */}
            {isAccessModalOpen && selectedPersonaForAccess && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200">
                        <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
                            <h3 className="font-bold flex items-center gap-2 text-base">
                                <Key className="h-5 w-5 text-green-400" />
                                {selectedPersonaForAccess.user ? 'Editar Acceso al Sistema' : 'Crear Acceso al Sistema'}
                            </h3>
                            <button onClick={() => { setIsAccessModalOpen(false); setSelectedPersonaForAccess(null); }} className="text-gray-400 hover:text-white transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-1">
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Persona seleccionada</p>
                                <p className="font-semibold text-gray-900">{selectedPersonaForAccess.nombres} {selectedPersonaForAccess.apellidos}</p>
                                <div className="flex gap-2 items-center mt-1">
                                    <span className="text-[10px] text-gray-500">Cargo actual:</span>
                                    {selectedPersonaForAccess.cargo ? getCargoBadge(selectedPersonaForAccess.cargo) : <span className="text-[10px] italic text-red-500 font-semibold bg-red-50 px-2 py-0.5 rounded border border-red-200">Ninguno (Congregante)</span>}
                                </div>
                            </div>

                            {accessError && (
                                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                                    {accessError}
                                </div>
                            )}

                            {/* FORMULARIO DE ACCESO (UNIFICADO) */}
                            <form onSubmit={handleSaveAccess} className="space-y-4" autoComplete="off">
                                {/* Evitar el autocompletado agresivo del navegador */}
                                <input type="text" style={{ display: 'none' }} />
                                <input type="password" style={{ display: 'none' }} />

                                <div className="p-4 bg-blue-50/50 border border-blue-200 text-blue-800 text-[11px] rounded-lg">
                                    {selectedPersonaForAccess.user 
                                        ? `Esta persona tiene un usuario registrado. Su(s) rol(es) de sistema actual(es): ${selectedPersonaForAccess.user.roles.map(r => r.name).join(', ') || 'Ninguno'}.`
                                        : `Se creará el usuario con la contraseña temporal por defecto: "12345678". Se le obligará a cambiarla al ingresar por primera vez.`
                                    }
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="access_email">Correo Electrónico de Acceso</Label>
                                    <Input
                                        id="access_email"
                                        type="email"
                                        value={accessEmail}
                                        onChange={e => setAccessEmail(e.target.value)}
                                        placeholder="correo@ejemplo.com"
                                        className="h-10 bg-background rounded-md text-sm"
                                        autoComplete="new-password"
                                        required
                                        disabled={selectedPersonaForAccess.email === 'admin@bpb.com' || !!(selectedPersonaForAccess.user && selectedPersonaForAccess.user.email === 'admin@bpb.com')}
                                    />
                                </div>

                                {selectedPersonaForAccess.user && (
                                    <div className="space-y-2">
                                        <Label htmlFor="access_password">
                                            Contraseña (Dejar en blanco para conservar)
                                        </Label>
                                        <Input
                                            id="access_password"
                                            type="password"
                                            value={accessPassword}
                                            onChange={e => setAccessPassword(e.target.value)}
                                            placeholder="Omitir si no deseas cambiarla"
                                            className="h-10 bg-background rounded-md text-sm"
                                            autoComplete="new-password"
                                        />
                                    </div>
                                )}

                                {/* Selector de Roles del Sistema (Spatie) */}
                                <div className="space-y-2 pt-2 border-t border-gray-100">
                                    <Label className="text-gray-700 font-semibold text-sm">Roles de Sistema (Permisos)</Label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                                        {roles.map(role => (
                                            <label 
                                                key={role.id} 
                                                className={`flex items-center gap-2 p-2 px-3 border rounded-lg select-none transition-all ${
                                                    (selectedPersonaForAccess.email === 'admin@bpb.com' || !!(selectedPersonaForAccess.user && selectedPersonaForAccess.user.email === 'admin@bpb.com'))
                                                        ? 'opacity-60 bg-gray-50 border-gray-200 cursor-not-allowed text-gray-400'
                                                        : selectedRoles.includes(role.name) 
                                                            ? 'bg-blue-50/50 border-blue-200 text-blue-900 cursor-pointer hover:bg-gray-50' 
                                                            : 'bg-white border-gray-200 text-gray-700 cursor-pointer hover:bg-gray-50'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRoles.includes(role.name)}
                                                    disabled={selectedPersonaForAccess.email === 'admin@bpb.com' || !!(selectedPersonaForAccess.user && selectedPersonaForAccess.user.email === 'admin@bpb.com')}
                                                    onChange={e => {
                                                        if (e.target.checked) {
                                                            setSelectedRoles(prev => [...prev, role.name]);
                                                        } else {
                                                            setSelectedRoles(prev => prev.filter(r => r !== role.name));
                                                        }
                                                    }}
                                                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 disabled:opacity-50"
                                                />
                                                <span className="text-xs font-semibold">{role.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1">
                                        Selecciona los roles de sistema que definen los módulos a los que esta cuenta tendrá acceso.
                                    </p>
                                </div>

                                <div className="flex justify-between items-center pt-4 border-t border-gray-100 gap-2">
                                    {selectedPersonaForAccess.user && selectedPersonaForAccess.user.email !== 'admin@bpb.com' ? (
                                        <Button 
                                            type="button" 
                                            variant="destructive"
                                            disabled={accessProcessing}
                                            onClick={() => {
                                                setIsAccessModalOpen(false);
                                                openToggleConfirmModal(selectedPersonaForAccess);
                                            }}
                                            className={`h-10 text-white ${
                                                selectedPersonaForAccess.user.activo 
                                                    ? 'bg-orange-600 hover:bg-orange-700' 
                                                    : 'bg-green-600 hover:bg-green-700'
                                            }`}
                                        >
                                            {selectedPersonaForAccess.user.activo ? 'Deshabilitar Acceso' : 'Habilitar Acceso'}
                                        </Button>
                                    ) : (
                                        <div></div>
                                    )}
                                    <div className="flex gap-2">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            onClick={() => { setIsAccessModalOpen(false); setSelectedPersonaForAccess(null); }}
                                            className="h-10 px-4"
                                        >
                                            Cancelar
                                        </Button>
                                        <Button 
                                            type="submit" 
                                            disabled={accessProcessing}
                                            className={`h-10 text-white px-5 ${
                                                selectedPersonaForAccess.user ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'
                                            }`}
                                        >
                                            {selectedPersonaForAccess.user ? 'Actualizar' : 'Crear Acceso'}
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación Estilizado de Habilitar/Deshabilitar */}
            {isToggleConfirmModalOpen && selectedPersonaForToggle && selectedPersonaForToggle.user && (
                <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200">
                        <div className="p-6 text-center space-y-4">
                            {/* Icono */}
                            <div className="flex justify-center">
                                <div className={`p-4 rounded-full ${
                                    selectedPersonaForToggle.user.activo 
                                        ? 'bg-orange-50 text-orange-500' 
                                        : 'bg-green-50 text-green-500'
                                }`}>
                                    {selectedPersonaForToggle.user.activo ? (
                                        <Lock className="h-10 w-10 animate-bounce" />
                                    ) : (
                                        <Key className="h-10 w-10 animate-pulse" />
                                    )}
                                </div>
                            </div>
                            
                            {/* Título */}
                            <div className="space-y-1">
                                <h3 className="text-lg font-bold text-gray-900">
                                    {selectedPersonaForToggle.user.activo ? '¿Deshabilitar Acceso?' : '¿Habilitar Acceso?'}
                                </h3>
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                                    {selectedPersonaForToggle.nombres} {selectedPersonaForToggle.apellidos}
                                </p>
                            </div>

                            {/* Descripción */}
                            <p className="text-sm text-gray-500 px-2 leading-relaxed">
                                {selectedPersonaForToggle.user.activo 
                                    ? 'El usuario no podrá iniciar sesión en la plataforma gestora. Su perfil y registros históricos de la iglesia se conservarán intactos.' 
                                    : 'Se activará el acceso del usuario para que pueda ingresar al sistema gestor de inmediato usando su correo registrado.'
                                }
                            </p>

                            {/* Botones */}
                            <div className="flex flex-col gap-2 pt-2">
                                <Button 
                                    type="button"
                                    disabled={accessProcessing}
                                    onClick={handleConfirmToggleAccess}
                                    className={`w-full h-11 text-white font-semibold rounded-xl ${
                                        selectedPersonaForToggle.user.activo 
                                            ? 'bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-600/10' 
                                            : 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-600/10'
                                    }`}
                                >
                                    {accessProcessing 
                                        ? 'Procesando...' 
                                        : (selectedPersonaForToggle.user.activo ? 'Sí, deshabilitar acceso' : 'Sí, habilitar acceso')
                                    }
                                </Button>
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    disabled={accessProcessing}
                                    onClick={() => { setIsToggleConfirmModalOpen(false); setSelectedPersonaForToggle(null); }}
                                    className="w-full h-11 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl"
                                >
                                    Cancelar
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modales de detalle */}
            <AfiModal
                isOpen={afiModalPersona !== null}
                onClose={() => setAfiModalPersona(null)}
                personaId={afiModalPersona?.id ?? 0}
                personaNombre={afiModalPersona?.nombre ?? ''}
            />
            <MinisteriosModal
                isOpen={ministeriosModalPersona !== null}
                onClose={() => setMinisteriosModalPersona(null)}
                personaId={ministeriosModalPersona?.id ?? 0}
                personaNombre={ministeriosModalPersona?.nombre ?? ''}
            />
            <MentoriaModal
                isOpen={mentoriaModalPersona !== null}
                onClose={() => setMentoriaModalPersona(null)}
                personaId={mentoriaModalPersona?.id ?? 0}
                personaNombre={mentoriaModalPersona?.nombre ?? ''}
            />
            <DiscipuladoModal
                isOpen={discipuladoModalPersona !== null}
                onClose={() => setDiscipuladoModalPersona(null)}
                personaId={discipuladoModalPersona?.id ?? 0}
                personaNombre={discipuladoModalPersona?.nombre ?? ''}
            />
            <ProfesorModal
                isOpen={profesorModalPersona !== null}
                onClose={() => setProfesorModalPersona(null)}
                personaId={profesorModalPersona?.id ?? 0}
                personaNombre={profesorModalPersona?.nombre ?? ''}
            />
            {/* Modal: Resetear contraseña */}
            {resetPwPersona && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setResetPwPersona(null)}>
                    <div className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <RotateCcw className="h-5 w-5 text-orange-500" />
                                Resetear Contraseña
                            </h3>
                            <button onClick={() => setResetPwPersona(null)} className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <p className="text-xs text-gray-500">
                                Nueva contraseña para <strong>{resetPwPersona.nombres} {resetPwPersona.apellidos}</strong>
                            </p>
                            {resetPwError && <p className="text-red-500 text-xs font-medium">{resetPwError}</p>}
                            <div className="space-y-2">
                                <Label>Nueva contraseña</Label>
                                <Input type="password" value={resetPw} onChange={e => setResetPw(e.target.value)} required minLength={8} placeholder="Mínimo 8 caracteres" />
                            </div>
                            <div className="space-y-2">
                                <Label>Confirmar</Label>
                                <Input type="password" value={resetPwConfirm} onChange={e => setResetPwConfirm(e.target.value)} required minLength={8} />
                            </div>
                            <Button
                                type="button"
                                disabled={resetPwProcessing}
                                onClick={() => {
                                    if (resetPw !== resetPwConfirm) { setResetPwError('Las contraseñas no coinciden.'); return; }
                                    if (resetPw.length < 8) { setResetPwError('Mínimo 8 caracteres.'); return; }
                                    setResetPwProcessing(true);
                                    setResetPwError(null);
                                    router.post(route('gestor.personas.reset-password', resetPwPersona.id), {
                                        password: resetPw,
                                        password_confirmation: resetPwConfirm,
                                    }, {
                                        preserveState: true,
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            setResetPwPersona(null);
                                            setResetPw('');
                                            setResetPwConfirm('');
                                        },
                                        onError: (err: any) => {
                                            setResetPwError(err.password || 'Error al cambiar contraseña.');
                                        },
                                        onFinish: () => {
                                            setResetPwProcessing(false);
                                        },
                                    });
                                }}
                                className="w-full h-11 bg-orange-600 hover:bg-orange-700 text-white"
                            >
                                {resetPwProcessing ? 'Cambiando...' : 'Resetear Contraseña'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </GestorLayout>
    );
}
