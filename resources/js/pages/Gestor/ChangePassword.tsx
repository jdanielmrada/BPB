import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import GestorLayout from '@/layouts/GestorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Key, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';

interface Props {
    forceChange?: boolean;
}

export default function ChangePassword({ forceChange }: Props) {
    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('gestor.password.update'));
    };

    return (
        <GestorLayout>
            <Head title="Cambiar Contraseña - Gestor BPB" />

            <div className="max-w-md mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Key className="h-6 w-6 text-amber-600" />
                        {forceChange ? 'Cambio de Contraseña Obligatorio' : 'Cambiar Contraseña'}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {forceChange
                            ? 'Por seguridad, debes cambiar tu contraseña temporal antes de acceder al sistema.'
                            : 'Actualizá tu contraseña de acceso al sistema.'}
                    </p>
                </div>

                {forceChange && (
                    <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        Estás usando la contraseña temporal por defecto. Debes cambiarla para continuar.
                    </div>
                )}

                {recentlySuccessful && (
                    <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 shrink-0" />
                        Contraseña actualizada correctamente.
                    </div>
                )}

                <form onSubmit={submit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
                    {!forceChange && (
                        <div className="space-y-2">
                            <Label htmlFor="current_password">Contraseña actual</Label>
                            <Input
                                id="current_password"
                                type="password"
                                value={data.current_password}
                                onChange={(e) => setData('current_password', e.target.value)}
                                className={errors.current_password ? 'border-red-500' : ''}
                                required
                            />
                            {errors.current_password && <p className="text-red-500 text-xs">{errors.current_password}</p>}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="password">Nueva contraseña</Label>
                        <Input
                            id="password"
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className={errors.password ? 'border-red-500' : ''}
                            required
                            minLength={8}
                        />
                        {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password_confirmation">Confirmar nueva contraseña</Label>
                        <Input
                            id="password_confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            required
                            minLength={8}
                        />
                    </div>

                    <Button type="submit" disabled={processing} className="w-full h-11">
                        {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Actualizar contraseña'}
                    </Button>
                </form>
            </div>
        </GestorLayout>
    );
}
