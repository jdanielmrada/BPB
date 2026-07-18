import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    locale: 'es' | 'en';
    availableLocales: ['es', 'en'];
    ziggy?: unknown;
    [key: string]: unknown;
}

// ===== AFI =====

export interface AfiCourseModel {
    id: number;
    afi_level_id: number;
    name_es: string;
    name_en: string;
    summary_es: string;
    summary_en: string;
    order: number;
    duration_hours: number | null;
}

export interface AfiLevelModel {
    id: number;
    slug: string;
    order: number;
    color_token: 'green' | 'yellow' | 'black';
    icon_name: string;
    name_es: string;
    name_en: string;
    tagline_es: string;
    tagline_en: string;
    description_es: string;
    description_en: string;
    objectives_es: string | null;
    objectives_en: string | null;
    duration_weeks: number;
    courses?: AfiCourseModel[];
    courses_count?: number;
}

export interface AfiStudentModel {
    id: number;
    full_name: string;
    afi_level_id: number;
    cohorte_id: number | null;
    mentor_id: number | null;
    photo_path: string | null;
    joined_at: string;
    testimony_es: string | null;
    testimony_en: string | null;
    is_featured: boolean;
    level?: AfiLevelModel;
    cohorte?: CohorteModel | null;
    mentor?: PersonaLiteModel | null;
}

export interface CohorteModel {
    id: number;
    nombre: string;
    afi_level_id: number;
    fecha_inicio: string;
    activa: boolean;
    profesor_id: number | null;
    seccion: string | null;
    estudiantes_count?: number;
    level?: AfiLevelModel;
    profesor?: PersonaLiteModel | null;
}

export interface ModuloModel {
    id: number;
    nombre: string;
    descripcion: string | null;
    afi_level_id: number;
    created_at: string;
    updated_at: string;
    level?: AfiLevelModel;
    proyectos_count?: number;
}

export interface ProyectoModel {
    id: number;
    persona_id: number | null;
    afi_student_id: number | null;
    modulo_id: number | null;
    url_archivo: string | null;
    calificacion: number | null;
    estado: 'pendiente' | 'aprobado' | 'reprobado' | null;
    retroalimentacion: string | null;
    afi_student?: AfiStudentModel | null;
    estudiante?: PersonaLiteModel | null;
    modulo?: ModuloModel | null;
}

export interface PersonaLiteModel {
    id: number;
    nombres: string;
    apellidos: string;
    nombre_completo?: string;
}

// ===== Events =====

export type EventCategory = 'conference' | 'retreat' | 'youth' | 'family' | 'outreach' | 'worship';
export type EventStatus = 'upcoming' | 'ongoing' | 'past';

export interface EventModel {
    id: number;
    slug: string;
    name_es: string;
    name_en: string;
    category: EventCategory;
    starts_at: string;
    ends_at: string | null;
    location: string;
    image_path: string | null;
    excerpt_es: string | null;
    excerpt_en: string | null;
    description_es: string | null;
    description_en: string | null;
    agenda_es: string | null;
    agenda_en: string | null;
    speakers_es: string | null;
    speakers_en: string | null;
    is_featured: boolean;
}
