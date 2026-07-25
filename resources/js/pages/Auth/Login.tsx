import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/gestor/login');
    };

    return (
        <PublicLayout>
            <Head title="Ingresar al Panel | BPB" />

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
                            className="inline-flex h-20 w-auto min-w-[80px] items-center justify-center rounded-2xl bg-card shadow-md ring-1 ring-border/10 mb-4 px-4"
                        >
                            <img src="/images/letras bpb negras.png" alt="BPB" className="h-12 w-auto object-contain dark:hidden" />
                            <img src="/images/logo-bpb-white.png" alt="BPB" className="h-12 w-auto object-contain hidden dark:block" />
                        </motion.div>
                        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
                            Gestor BPB
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Ingresa tus credenciales para acceder al panel
                        </p>
                    </div>

                    <Card className="border border-border/40 bg-card shadow-xl rounded-3xl overflow-hidden relative">
                        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-bpb-yellow/10 blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-bpb-green/10 blur-3xl pointer-events-none" />
                        
                        <CardHeader className="pt-8 px-8 pb-4">
                            <h2 className="text-xl font-bold font-display text-foreground">
                                Iniciar sesión
                            </h2>
                        </CardHeader>

                        <CardContent className="p-8 pt-0">
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Email field */}
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Correo electrónico
                                    </Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/75" />
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="admin@bpb.com"
                                            className="pl-11 h-12 bg-background/50 border-border/60 rounded-xl focus:ring-primary focus:border-primary text-sm"
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="text-xs text-destructive font-medium mt-1">{errors.email}</p>
                                    )}
                                </div>

                                {/* Password field */}
                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Contraseña
                                    </Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/75" />
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="••••••••"
                                            className="pl-11 pr-11 h-12 bg-background/50 border-border/60 rounded-xl focus:ring-primary focus:border-primary text-sm"
                                            required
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

                                {/* Remember me checkbox */}
                                <div className="flex items-center space-x-2 pt-1">
                                    <input
                                        type="checkbox"
                                        id="remember"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary bg-background"
                                    />
                                    <label htmlFor="remember" className="text-xs font-medium text-muted-foreground cursor-pointer select-none">
                                        Recordar mi sesión en este dispositivo
                                    </label>
                                </div>

                                {/* Submit button */}
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full h-12 rounded-xl bg-foreground text-background font-semibold hover:bg-foreground/90 transition shadow-lg shadow-foreground/5 mt-4"
                                >
                                    {processing ? 'Iniciando sesión...' : 'Ingresar'}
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
