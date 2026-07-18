import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function ForceChangePassword() {
    const { data, setData, post, processing, errors } = useForm({
        password: '',
        password_confirmation: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(route('gestor.password.update'));
    };

    return (
        <PublicLayout>
            <Head title="Cambio Obligatorio de Contraseña | BPB" />

            <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    {/* Brand Header */}
                    <div className="mb-8 text-center">
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-card shadow-md ring-1 ring-border/10 mb-4"
                        >
                            <img src="/images/logo-bpb-dark.png" alt="BPB" className="h-12 w-12 object-contain" />
                        </motion.div>
                        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                            Actualizar Contraseña
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground px-4">
                            Por motivos de seguridad, debes definir una contraseña nueva para tu cuenta.
                        </p>
                    </div>

                    <Card className="border border-border/40 bg-card shadow-xl rounded-3xl overflow-hidden relative">
                        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-bpb-yellow/10 blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-bpb-green/10 blur-3xl pointer-events-none" />
                        
                        <CardHeader className="pt-8 px-8 pb-2">
                            <h2 className="text-lg font-bold font-display text-foreground flex items-center gap-2">
                                <Lock className="h-5 w-5 text-amber-500" />
                                Nueva Contraseña
                            </h2>
                        </CardHeader>

                        <CardContent className="p-8 pt-4">
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Password field */}
                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Contraseña Nueva
                                    </Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/75" />
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Mínimo 8 caracteres"
                                            className="pl-11 pr-11 h-12 bg-background/50 border-border/60 rounded-xl focus:ring-primary focus:border-primary text-sm"
                                            required
                                            autoFocus
                                            autoComplete="new-password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-xs text-destructive font-medium mt-1">{errors.password}</p>
                                    )}
                                </div>

                                {/* Password confirmation field */}
                                <div className="space-y-2">
                                    <Label htmlFor="password_confirmation" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Confirmar Contraseña
                                    </Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/75" />
                                        <Input
                                            id="password_confirmation"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={data.password_confirmation}
                                            onChange={(e) => setData('password_confirmation', e.target.value)}
                                            placeholder="Repite la contraseña"
                                            className="pl-11 pr-11 h-12 bg-background/50 border-border/60 rounded-xl focus:ring-primary focus:border-primary text-sm"
                                            required
                                            autoComplete="new-password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-[11px] rounded-lg">
                                    Nota: No podrás utilizar la contraseña temporal por defecto ("12345678").
                                </div>

                                {/* Submit button */}
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full h-12 rounded-xl bg-foreground text-background font-semibold hover:bg-foreground/90 transition shadow-lg shadow-foreground/5 mt-4"
                                >
                                    {processing ? 'Actualizando contraseña...' : 'Actualizar Contraseña'}
                                    {!processing && <ArrowRight className="ml-2 h-4 w-4" />}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </PublicLayout>
    );
}
