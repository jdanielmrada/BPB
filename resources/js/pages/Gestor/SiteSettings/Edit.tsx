import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, Church, Globe, Clock, MessageCircle, Video, BookOpen, Plus, Trash2, ChevronUp, ChevronDown, Shield, MapPin, Image, UploadCloud } from 'lucide-react';

interface SubjectItem {
    label_es: string;
    label_en: string;
    order: number;
}

interface Props {
    settings: Record<string, string>;
}

export default function Edit({ settings }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        church_name: settings['church.name'] || '',
        church_address: settings['church.address'] || '',
        church_phone: settings['church.phone'] || '',
        church_email: settings['church.email'] || '',
        whatsapp_number: settings['whatsapp.number'] || '',
        social_instagram: settings['social.instagram'] || '',
        social_facebook: settings['social.facebook'] || '',
        social_youtube: settings['social.youtube'] || '',
        social_tiktok: settings['social.tiktok'] || '',
        social_whatsapp: settings['social.whatsapp'] || '',
        schedule_sunday: settings['schedule.sunday'] || '',
        schedule_wednesday: settings['schedule.wednesday'] || '',
        schedule_friday: settings['schedule.friday'] || '',
        teaching_video_url: settings['teaching.video_url'] || '',
        home_prayer: settings['home.prayer'] || '',
        home_prayer_ref: settings['home.prayer_ref'] || '',
        contact_subjects: settings['contact_subjects'] || '[]',
        eclesiastical_roles: settings['eclesiastical_roles'] || "Pastor\nLíder\nEstudiante",
        map_embed_url: settings['map.embed_url'] || '',
        pastores_imagen_1: null as File | null,
        pastores_imagen_2: null as File | null,
        carusel_imagen_1: null as File | null,
        carusel_imagen_2: null as File | null,
        carusel_imagen_3: null as File | null,
    });

    const [subjects, setSubjects] = useState<SubjectItem[]>(() => {
        try {
            return JSON.parse(settings['contact_subjects'] || '[]');
        } catch {
            return [];
        }
    });

    // Preview states for image uploads
    const [previewPastor1, setPreviewPastor1] = useState<string | null>(null);
    const [previewPastor2, setPreviewPastor2] = useState<string | null>(null);
    const [previewCarusel1, setPreviewCarusel1] = useState<string | null>(null);
    const [previewCarusel2, setPreviewCarusel2] = useState<string | null>(null);
    const [previewCarusel3, setPreviewCarusel3] = useState<string | null>(null);

    const syncSubjects = (next: SubjectItem[]) => {
        setSubjects(next);
        setData('contact_subjects', JSON.stringify(next));
    };

    const addSubject = () => {
        syncSubjects([...subjects, { label_es: '', label_en: '', order: subjects.length }]);
    };

    const removeSubject = (index: number) => {
        const next = subjects.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i }));
        syncSubjects(next);
    };

    const updateSubject = (index: number, field: 'label_es' | 'label_en', value: string) => {
        const next = subjects.map((s, i) => (i === index ? { ...s, [field]: value } : s));
        syncSubjects(next);
    };

    const moveSubject = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= subjects.length) return;
        const next = [...subjects];
        [next[index], next[target]] = [next[target], next[index]];
        syncSubjects(next.map((s, i) => ({ ...s, order: i })));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('gestor.settings.update'));
    };

    const field = (id: string, label: string, placeholder: string, type = 'text') => (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                type={type}
                value={(data as any)[id] || ''}
                onChange={(e) => setData(id as any, e.target.value)}
                placeholder={placeholder}
                className={errors[id as keyof typeof errors] ? 'border-red-500' : ''}
            />
            {errors[id as keyof typeof errors] && (
                <p className="text-red-500 text-sm">{errors[id as keyof typeof errors]}</p>
            )}
        </div>
    );

    return (
        <GestorLayout>
            <Head title="Configuración del Sitio - Gestor BPB" />

            <div className="max-w-3xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Configuración del Sitio</h1>
                    <p className="text-gray-500 mt-1">
                        Datos de la iglesia, redes sociales y horarios visibles en la web pública.
                    </p>
                </div>

                <form onSubmit={submit} encType="multipart/form-data" className="space-y-8">
                    {/* Iglesia */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Church className="h-5 w-5 text-blue-500" />
                            <h2 className="font-semibold text-gray-800">Información de la Iglesia</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {field('church_name', 'Nombre de la Iglesia', 'Ej. Bendecidos para Bendecir')}
                            {field('church_address', 'Dirección', 'Ej. Maracay, Venezuela')}
                            {field('church_phone', 'Teléfono', 'Ej. +58 412 000 0000')}
                            {field('church_email', 'Email', 'contacto@iglesia.com', 'email')}
                            {field('whatsapp_number', 'WhatsApp (número)', 'Ej. 584121234567')}
                        </div>
                    </div>

                    {/* Redes Sociales */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Globe className="h-5 w-5 text-purple-500" />
                            <h2 className="font-semibold text-gray-800">Redes Sociales</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {field('social_instagram', 'Instagram (URL)', 'https://instagram.com/bpb', 'url')}
                            {field('social_facebook', 'Facebook (URL)', 'https://facebook.com/bpb', 'url')}
                            {field('social_youtube', 'YouTube (URL)', 'https://youtube.com/@bpb', 'url')}
                            {field('social_tiktok', 'TikTok (URL)', 'https://tiktok.com/@bpb', 'url')}
                            {field('social_whatsapp', 'WhatsApp (URL)', 'https://whatsapp.com/channel/...', 'url')}
                        </div>
                    </div>

                    {/* Mapa */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <MapPin className="h-5 w-5 text-red-500" />
                            <h2 className="font-semibold text-gray-800">Mapa (Google Maps)</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Pegá directamente el código iframe de Google Maps (Compartir → Insertar mapa → copiar todo el HTML).
                            El sistema extrae la URL automáticamente.
                        </p>
                        {field('map_embed_url', 'Código del mapa', 'Pega aquí el enlace o el código iframe de Google Maps', 'text')}
                    </div>

                    {/* Imágenes de Pastores */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Image className="h-5 w-5 text-pink-500" />
                            <h2 className="font-semibold text-gray-800">Imágenes de Pastores</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Estas imágenes aparecen en la página Nuestros Pastores. Deben ser JPEG de <strong>719×1280 píxeles</strong>.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Imagen 1 */}
                            <div className="space-y-3">
                                <Label htmlFor="pastores_imagen_1">Imagen 1 (pastor1.jpeg)</Label>
                                <div className="flex items-center gap-3">
                                    <img
                                        src={previewPastor1 || `/images/pastores/pastor1.jpeg?t=${new Date().getTime()}`}
                                        alt="Pastor 1"
                                        className="h-32 w-20 object-cover rounded-lg border border-gray-200"
                                    />
                                    <label className="flex-1 flex items-center justify-center gap-2 h-20 rounded-lg border-2 border-dashed border-gray-300 hover:border-bpb-green/50 cursor-pointer transition-colors">
                                        <UploadCloud className="h-5 w-5 text-gray-400" />
                                        <span className="text-sm text-gray-500">Click para cambiar</span>
                                        <input
                                            type="file"
                                            id="pastores_imagen_1"
                                            accept=".jpeg,.jpg"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setData('pastores_imagen_1', file);
                                                    setPreviewPastor1(URL.createObjectURL(file));
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                                {errors.pastores_imagen_1 && <p className="text-red-500 text-xs">{errors.pastores_imagen_1}</p>}
                            </div>

                            {/* Imagen 2 */}
                            <div className="space-y-3">
                                <Label htmlFor="pastores_imagen_2">Imagen 2 (pastor2.jpeg)</Label>
                                <div className="flex items-center gap-3">
                                    <img
                                        src={previewPastor2 || `/images/pastores/pastor2.jpeg?t=${new Date().getTime()}`}
                                        alt="Pastor 2"
                                        className="h-32 w-20 object-cover rounded-lg border border-gray-200"
                                    />
                                    <label className="flex-1 flex items-center justify-center gap-2 h-20 rounded-lg border-2 border-dashed border-gray-300 hover:border-bpb-green/50 cursor-pointer transition-colors">
                                        <UploadCloud className="h-5 w-5 text-gray-400" />
                                        <span className="text-sm text-gray-500">Click para cambiar</span>
                                        <input
                                            type="file"
                                            id="pastores_imagen_2"
                                            accept=".jpeg,.jpg"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setData('pastores_imagen_2', file);
                                                    setPreviewPastor2(URL.createObjectURL(file));
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                                {errors.pastores_imagen_2 && <p className="text-red-500 text-xs">{errors.pastores_imagen_2}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Imágenes del Carrusel */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Image className="h-5 w-5 text-orange-500" />
                            <h2 className="font-semibold text-gray-800">Imágenes del Carrusel (Inicio)</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Estas imágenes aparecen en el carrusel de la página de Inicio. Deben ser JPG de <strong>3840×2160 píxeles</strong>.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-3">
                                <Label htmlFor="carusel_imagen_1">Imagen 1</Label>
                                <img src={previewCarusel1 || `/images/carusel/carusel_1.jpg?t=${new Date().getTime()}`} alt="Carrusel 1" className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                                <label className="flex items-center justify-center gap-2 h-16 rounded-lg border-2 border-dashed border-gray-300 hover:border-bpb-green/50 cursor-pointer transition-colors">
                                    <UploadCloud className="h-4 w-4 text-gray-400" />
                                    <span className="text-xs text-gray-500">Click para cambiar</span>
                                    <input type="file" id="carusel_imagen_1" accept=".jpeg,.jpg" className="hidden"
                                        onChange={(e) => { const f = e.target.files?.[0]; if (f) { setData('carusel_imagen_1', f); setPreviewCarusel1(URL.createObjectURL(f)); } }} />
                                </label>
                                {errors.carusel_imagen_1 && <p className="text-red-500 text-xs">{errors.carusel_imagen_1}</p>}
                            </div>
                            <div className="space-y-3">
                                <Label htmlFor="carusel_imagen_2">Imagen 2</Label>
                                <img src={previewCarusel2 || `/images/carusel/carusel_2.jpg?t=${new Date().getTime()}`} alt="Carrusel 2" className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                                <label className="flex items-center justify-center gap-2 h-16 rounded-lg border-2 border-dashed border-gray-300 hover:border-bpb-green/50 cursor-pointer transition-colors">
                                    <UploadCloud className="h-4 w-4 text-gray-400" />
                                    <span className="text-xs text-gray-500">Click para cambiar</span>
                                    <input type="file" id="carusel_imagen_2" accept=".jpeg,.jpg" className="hidden"
                                        onChange={(e) => { const f = e.target.files?.[0]; if (f) { setData('carusel_imagen_2', f); setPreviewCarusel2(URL.createObjectURL(f)); } }} />
                                </label>
                                {errors.carusel_imagen_2 && <p className="text-red-500 text-xs">{errors.carusel_imagen_2}</p>}
                            </div>
                            <div className="space-y-3">
                                <Label htmlFor="carusel_imagen_3">Imagen 3</Label>
                                <img src={previewCarusel3 || `/images/carusel/carusel_3.jpg?t=${new Date().getTime()}`} alt="Carrusel 3" className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                                <label className="flex items-center justify-center gap-2 h-16 rounded-lg border-2 border-dashed border-gray-300 hover:border-bpb-green/50 cursor-pointer transition-colors">
                                    <UploadCloud className="h-4 w-4 text-gray-400" />
                                    <span className="text-xs text-gray-500">Click para cambiar</span>
                                    <input type="file" id="carusel_imagen_3" accept=".jpeg,.jpg" className="hidden"
                                        onChange={(e) => { const f = e.target.files?.[0]; if (f) { setData('carusel_imagen_3', f); setPreviewCarusel3(URL.createObjectURL(f)); } }} />
                                </label>
                                {errors.carusel_imagen_3 && <p className="text-red-500 text-xs">{errors.carusel_imagen_3}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Horarios */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Clock className="h-5 w-5 text-amber-500" />
                            <h2 className="font-semibold text-gray-800">Horarios de Servicio</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {field('schedule_sunday', 'Domingo', 'Domingo · 9:00 AM y 11:00 AM')}
                            {field('schedule_wednesday', 'Miércoles', 'Miércoles · 7:30 PM')}
                            {field('schedule_friday', 'Viernes', 'Viernes · 7:30 PM (Jóvenes)')}
                        </div>
                    </div>

                    {/* Video de Enseñanza */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Video className="h-5 w-5 text-red-500" />
                            <h2 className="font-semibold text-gray-800">Video de Enseñanza (Inicio)</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Video destacado que aparece en la sección de Enseñanza del inicio.
                        </p>
                        {field('teaching_video_url', 'URL del Video (YouTube embed)', 'https://www.youtube.com/embed/vRydZQZ08OQ', 'url')}
                    </div>

                    {/* Oración del Inicio */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <BookOpen className="h-5 w-5 text-bpb-green" />
                            <h2 className="font-semibold text-gray-800">Oración del Inicio</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Texto dinámico que aparece en el inicio. Puede ser una oración, reflexión o versículo semanal.
                        </p>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="home_prayer">Texto de la oración</Label>
                                <Textarea
                                    id="home_prayer"
                                    value={data.home_prayer || ''}
                                    onChange={(e) => setData('home_prayer', e.target.value)}
                                    placeholder="Ej. Señor, te pedimos que guardes a cada familia..."
                                    rows={4}
                                />
                            </div>
                            {field('home_prayer_ref', 'Referencia bíblica', 'Ej. Salmo 91:1-2')}
                        </div>
                    </div>

                    {/* Cargos Eclesiásticos */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Shield className="h-5 w-5 text-indigo-500" />
                            <h2 className="font-semibold text-gray-800">Cargos Eclesiásticos</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Cargos disponibles para asignar a personas (Pastor, Líder, Estudiante, etc.). Un cargo por línea.
                        </p>
                        <div className="space-y-2">
                            <Label htmlFor="eclesiastical_roles">Lista de cargos</Label>
                            <Textarea
                                id="eclesiastical_roles"
                                value={data.eclesiastical_roles || ''}
                                onChange={(e) => setData('eclesiastical_roles', e.target.value)}
                                placeholder="Pastor\nLíder\nEstudiante"
                                rows={6}
                            />
                        </div>
                    </div>

                    {/* Asuntos de Contacto */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <MessageCircle className="h-5 w-5 text-green-500" />
                            <h2 className="font-semibold text-gray-800">Asuntos de Contacto</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Opciones que aparecen en el modal de WhatsApp
                        </p>
                        <div className="space-y-3">
                            {subjects.map((subject, index) => (
                                <div key={index} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                                    <div className="flex flex-col gap-1 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => moveSubject(index, -1)}
                                            disabled={index === 0}
                                            className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                                        >
                                            <ChevronUp className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => moveSubject(index, 1)}
                                            disabled={index === subjects.length - 1}
                                            className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                                        >
                                            <ChevronDown className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <div className="flex-1 grid grid-cols-2 gap-2">
                                        <div>
                                            <Label className="text-xs">Español</Label>
                                            <Input
                                                value={subject.label_es}
                                                onChange={(e) => updateSubject(index, 'label_es', e.target.value)}
                                                placeholder="Ej. Oración"
                                                className="mt-1 h-9 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-xs">English</Label>
                                            <Input
                                                value={subject.label_en}
                                                onChange={(e) => updateSubject(index, 'label_en', e.target.value)}
                                                placeholder="Ej. Prayer"
                                                className="mt-1 h-9 text-sm"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeSubject(index)}
                                        className="pt-2 text-red-400 hover:text-red-600"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={addSubject}
                                className="flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-medium"
                            >
                                <Plus className="h-4 w-4" />
                                Agregar asunto
                            </button>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={processing} className="h-12 px-8 flex items-center gap-2">
                            {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                            Guardar Configuración
                        </Button>
                    </div>
                </form>
            </div>
        </GestorLayout>
    );
}
