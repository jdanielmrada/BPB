import React, { PropsWithChildren, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    BookOpen,
    Settings,
    LogOut,
    Menu,
    X,
    Shield,
    ChevronDown,
    UserCheck,
    FileText,
    GraduationCap,
    BookKey,
    Layers,
    Church,
    Calendar,
} from 'lucide-react';

interface AfiSubItem {
    name: string;
    href: string;
    active: boolean;
    icon: typeof BookOpen;
    permission: string;
}

export default function GestorLayout({ children }: PropsWithChildren) {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const permissions: string[] = user?.permissions ?? [];

    // Estado para el menú móvil
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    // Estado para el sub-menú AFI colapsable
    const [isAfiOpen, setIsAfiOpen] = useState(() => {
        return route().current('gestor.cohortes.*') ||
            route().current('gestor.afi-estudiantes.*') ||
            route().current('gestor.proyectos.*') ||
            route().current('gestor.niveles.*') ||
            route().current('gestor.modulos.*') ||
            route().current('gestor.cursos.*') ||
            route().current('gestor.afi-profesores.*');
    });

    // AFI sub-items: gated by individual permissions. Routes not registered
    // (because user lacks the can: middleware) won't be reachable; the
    // permission gate here is the UX filter.
    const afiSubItems: AfiSubItem[] = [
        {
            name: 'Cohortes',
            href: route('gestor.cohortes.index'),
            active: !!route().current('gestor.cohortes.*'),
            icon: GraduationCap,
            permission: 'ver_afi',
        },
        {
            name: 'Estudiantes',
            href: route('gestor.afi-estudiantes.index'),
            active: !!route().current('gestor.afi-estudiantes.*'),
            icon: UserCheck,
            permission: 'inscribir_estudiante',
        },
        {
            name: 'Proyectos',
            href: route('gestor.proyectos.index'),
            active: !!route().current('gestor.proyectos.*'),
            icon: FileText,
            permission: 'evaluar_proyecto',
        },
        {
            name: 'Niveles',
            href: route('gestor.niveles.index'),
            active: !!route().current('gestor.niveles.*'),
            icon: BookKey,
            permission: 'gestionar_niveles',
        },
        {
            name: 'Módulos',
            href: route('gestor.modulos.index'),
            active: !!route().current('gestor.modulos.*'),
            icon: Layers,
            permission: 'gestionar_modulos',
        },
        {
            name: 'Cursos',
            href: route('gestor.cursos.index'),
            active: !!route().current('gestor.cursos.*'),
            icon: BookOpen,
            permission: 'gestionar_cursos',
        },
        {
            name: 'Profesores',
            href: route('gestor.afi-profesores.index'),
            active: !!route().current('gestor.afi-profesores.*'),
            icon: GraduationCap,
            permission: 'ver_afi',
        },
    ];

    // Only show sub-items the user is allowed to see.
    const visibleAfiSubItems = afiSubItems.filter((s) => permissions.includes(s.permission));
    const isAfiSectionActive = visibleAfiSubItems.some((s) => s.active);
    const showAfiSection = visibleAfiSubItems.length > 0;

    const navItems = [
        { name: 'Dashboard', href: route('gestor.dashboard'), active: route().current('gestor.dashboard'), icon: LayoutDashboard, permission: 'ver_dashboard' },
        { name: 'Discipulado', href: route('gestor.discipulado.dashboard'), active: route().current('gestor.discipulado.*'), icon: UserCheck, permission: 'gestionar_discipulado' },
        { name: 'Personas', href: route('gestor.personas.index'), active: route().current('gestor.personas.*'), icon: Users, permission: 'ver_personas' },
        { name: 'Familias', href: route('gestor.familias.index'), active: route().current('gestor.familias.*'), icon: Users, permission: 'ver_familias' },
        { name: 'Ministerios', href: route('gestor.ministerios.index'), active: route().current('gestor.ministerios.*'), icon: Church, permission: 'ver_ministerios' },
        { name: 'Eventos', href: route('gestor.eventos.index'), active: route().current('gestor.eventos.*'), icon: Calendar, permission: 'ver_eventos' },
        { name: 'Roles y Permisos', href: route('gestor.roles.index'), active: route().current('gestor.roles.*'), icon: Shield, permission: 'gestionar_roles' },
        { name: 'Configuración', href: route('gestor.settings.edit'), active: route().current('gestor.settings.*'), icon: Settings, permission: 'gestionar_cargos' },
        { name: 'Manual', href: route('gestor.manual'), active: route().current('gestor.manual'), icon: BookOpen, permission: 'gestionar_roles' },
    ];

    // Filter out nav items the user lacks permission to see.
    const visibleNavItems = navItems.filter((item) => {
        const required = (item as { permission?: string }).permission;
        return !required || permissions.includes(required);
    });

    const NavLinks = ({ onClick }: { onClick?: () => void }) => (
        <ul className="space-y-1 px-3">
            {visibleNavItems.map((item) => (
                <li key={item.name}>
                    <Link
                        href={item.href}
                        onClick={onClick}
                        className={`flex items-center gap-3 px-3 py-3 md:py-2 rounded-md transition-colors ${
                            item.active
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                    >
                        <item.icon className="h-6 w-6 md:h-5 md:w-5" />
                        <span className="text-base md:text-sm">{item.name}</span>
                    </Link>
                </li>
            ))}

            {/* AFI sub-menu — collapsible, permission-gated. */}
            {showAfiSection && (
                <li>
                    <button
                        type="button"
                        onClick={() => setIsAfiOpen((v) => !v)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-3 md:py-2 rounded-md transition-colors ${
                            isAfiSectionActive
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                        aria-expanded={isAfiOpen}
                    >
                        <span className="flex items-center gap-3">
                            <BookOpen className="h-6 w-6 md:h-5 md:w-5" />
                            <span className="text-base md:text-sm">Academia AFI</span>
                        </span>
                        <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                                isAfiOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </button>
                    {isAfiOpen && (
                        <ul className="mt-1 ml-4 space-y-1 border-l border-slate-700 pl-2">
                            {visibleAfiSubItems.map((sub) => (
                                <li key={sub.name}>
                                    <Link
                                        href={sub.href}
                                        onClick={onClick}
                                        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                                            sub.active
                                                ? 'bg-blue-500/30 text-white'
                                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        <sub.icon className="h-4 w-4" />
                                        <span>{sub.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
            )}
        </ul>
    );

    const UserProfile = () => (
        <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-lg text-white">
                {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden text-white">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <Link href={route('gestor.password.cambiar')} className="text-xs text-slate-400 hover:text-white transition-colors truncate block">
                    Cambiar contraseña
                </Link>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            
            {/* Overlay Móvil (Fondo oscuro) */}
            {isMobileMenuOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar (Móvil & Desktop) */}
            <aside 
                className={`fixed inset-y-0 left-0 z-50 flex flex-col w-72 md:w-64 bg-slate-900 shadow-xl transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0 ${
                    isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between h-16 border-b border-slate-800 px-4 md:justify-center">
                    <span className="text-xl font-bold tracking-wider text-white">BPB Gestor</span>
                    
                    <button 
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="md:hidden text-slate-400 hover:text-white p-1"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>
                
                <nav className="flex-1 overflow-y-auto py-4">
                    <NavLinks onClick={() => setIsMobileMenuOpen(false)} />
                </nav>
                
                <div className="p-4 border-t border-slate-800">
                    <UserProfile />
                </div>
            </aside>

            {/* Contenido Principal */}
            <div className="flex flex-col flex-1 overflow-hidden min-w-0">
                {/* Cabecera */}
                <header className="flex items-center justify-between h-16 bg-white border-b px-4 sm:px-6 shadow-sm z-10 shrink-0">
                    <div className="flex items-center">
                        <button 
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="md:hidden mr-3 p-2 text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                            aria-label="Abrir menú"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <h2 className="text-lg md:text-xl font-semibold text-gray-800 truncate">
                            Panel Administrativo
                        </h2>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-4">
                        <Link href={route('home')} className="text-sm text-blue-600 hover:underline hidden sm:block">
                            Ver sitio público
                        </Link>
                        <Link 
                            href={route('gestor.logout')} 
                            method="post" 
                            as="button"
                            className="flex items-center justify-center gap-2 text-sm text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 p-2 sm:px-3 sm:py-1.5 rounded-md transition-colors"
                            aria-label="Cerrar sesión"
                        >
                            <LogOut className="h-5 w-5 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">Salir</span>
                        </Link>
                    </div>
                </header>

                {/* Área de Página */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gray-50">
                    <div className="max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
