import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save, Loader2, Church, Globe, Clock, Phone } from 'lucide-react';

interface Props {
    settings: Record<string, string>;
}

export default function Edit({ settings }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        church_name: settings['church.name'] || '',
        church_address: settings['church.address'] || '',
        church_phone: settings['church.phone'] || '',
        church_email: settings['church.email'] || '',
        social_instagram: settings['social.instagram'] || '',
        social_facebook: settings['social.facebook'] || '',
        social_youtube: settings['social.youtube'] || '',
        schedule_sunday: settings['schedule.sunday'] || '',
        schedule_wednesday: settings['schedule.wednesday'] || '',
        schedule_friday: settings['schedule.friday'] || '',
    });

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
                onChange={e => setData(id as any, e.target.value)}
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

                <form onSubmit={submit} className="space-y-8">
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
                        </div>
                    </div>

                    {/* Redes Sociales */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                            <Globe className="h-5 w-5 text-purple-500" />
                            <h2 className="font-semibold text-gray-800">Redes Sociales</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {field('social_instagram', 'Instagram (URL)', 'https://instagram.com/bpb', 'url')}
                            {field('social_facebook', 'Facebook (URL)', 'https://facebook.com/bpb', 'url')}
                            {field('social_youtube', 'YouTube (URL)', 'https://youtube.com/@bpb', 'url')}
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
