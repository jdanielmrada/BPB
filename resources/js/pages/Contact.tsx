import { Head, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Send, Youtube } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';

export default function Contact() {
    const { t } = useTranslation('contact');
    const { props } = usePage();
    const site = (props as any).site_settings as Record<string, string> | undefined;
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        setTimeout(() => {
            setSending(false);
            setSent(true);
            setForm({ name: '', email: '', phone: '', subject: '', message: '' });
            setTimeout(() => setSent(false), 5000);
        }, 1000);
    };

    return (
        <PublicLayout>
            <Head title={t('meta.title')}>
                <meta name="description" content={t('meta.description')} />
            </Head>

            {/* Hero */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero pt-32 pb-16 text-foreground dark:text-white md:pt-40 transition-colors duration-300">
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-yellow/15 blur-3xl" />
                <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-bpb-green/15 blur-3xl" />
                <div className="container relative mx-auto px-4 lg:px-8">
                    <motion.div
                        initial="hidden"
                        animate="show"
                        variants={staggerContainer}
                        className="max-w-3xl"
                    >
                        <motion.span
                            variants={fadeInUp}
                            className="mb-4 inline-block rounded-full border border-foreground/10 bg-foreground/5 dark:border-white/10 dark:bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow backdrop-blur-sm"
                        >
                            {t('hero.eyebrow')}
                        </motion.span>
                        <motion.h1
                            variants={fadeInUp}
                            className="font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl lg:text-7xl text-foreground dark:text-white"
                        >
                            {t('hero.title')}
                        </motion.h1>
                        <motion.p
                            variants={fadeInUp}
                            className="mt-6 max-w-2xl text-base leading-relaxed text-foreground/80 dark:text-white/80 md:text-lg"
                        >
                            {t('hero.subtitle')}
                        </motion.p>
                    </motion.div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background dark:to-black/50 pointer-events-none" />
            </section>

            {/* Form & Info */}
            <section data-nav-theme="light" className="py-20 lg:py-24">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-5">
                        {/* Info */}
                        <motion.div
                            initial="hidden"
                            whileInView="show"
                            viewport={viewportOnce}
                            variants={staggerContainer}
                            className="space-y-6 lg:col-span-2"
                        >
                            <Card className="overflow-hidden bg-card text-foreground border border-foreground/10 dark:border-0 dark:bg-bpb-gradient-dark dark:text-white shadow-xl">
                                <CardContent className="p-6">
                                    <h3 className="mb-4 font-display text-lg font-bold">{t('info.schedule')}</h3>
                                    <ul className="space-y-3 text-sm text-foreground/80 dark:text-white/80">
                                        <li className="flex items-center gap-3">
                                            <Clock className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow" />
                                            <span>{site?.['schedule.sunday'] || (t('info.address') === 'Dirección' ? 'Domingo · 9:00 AM y 11:00 AM' : 'Sunday · 9:00 AM & 11:00 AM')}</span>
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <Clock className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow" />
                                            <span>{site?.['schedule.wednesday'] || (t('info.address') === 'Dirección' ? 'Miércoles · 7:30 PM' : 'Wednesday · 7:30 PM')}</span>
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <Clock className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow" />
                                            <span>{site?.['schedule.friday'] || (t('info.address') === 'Dirección' ? 'Viernes · 7:30 PM (jóvenes)' : 'Friday · 7:30 PM (youth)')}</span>
                                        </li>
                                    </ul>
                                </CardContent>
                            </Card>

                            {[
                                { Icon: MapPin, label: t('info.address'), value: site?.['church.address'] || t('info.addressValue') },
                                { Icon: Phone, label: t('info.phone'), value: site?.['church.phone'] || t('info.phoneValue') },
                                { Icon: Mail, label: t('info.email'), value: site?.['church.email'] || t('info.emailValue') },
                            ].map(({ Icon, label, value }) => (
                                <motion.div key={label} variants={fadeInUp} className="flex items-start gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-bpb-yellow/15 text-bpb-yellow-dark">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
                                        <p className="mt-1 text-sm font-semibold">{value}</p>
                                    </div>
                                </motion.div>
                            ))}

                            <motion.div variants={fadeInUp} className="pt-4">
                                <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-[0.18em] text-bpb-yellow-dark">
                                    {t('social.title')}
                                </h3>
                                <div className="flex items-center gap-3">
                                    {[
                                        { Icon: Instagram, label: t('social.instagram'), url: site?.['social.instagram'] || '#' },
                                        { Icon: Facebook, label: t('social.facebook'), url: site?.['social.facebook'] || '#' },
                                        { Icon: Youtube, label: t('social.youtube'), url: site?.['social.youtube'] || '#' },
                                    ].map(({ Icon, label, url }) => (
                                        <a
                                            key={label}
                                            href={url}
                                            target={url !== '#' ? '_blank' : undefined}
                                            rel={url !== '#' ? 'noreferrer' : undefined}
                                            aria-label={label}
                                            className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-card text-foreground transition hover:border-bpb-green/50 hover:bg-bpb-green/5 hover:text-bpb-green-dark"
                                        >
                                            <Icon className="h-4 w-4" />
                                        </a>
                                    ))}
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Form */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ duration: 0.5 }}
                            className="lg:col-span-3"
                        >
                            <Card className="border-border/60">
                                <CardContent className="p-6 md:p-8">
                                    {sent && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mb-6 rounded-xl border border-bpb-green/30 bg-bpb-green/10 p-4 text-sm text-bpb-green-dark"
                                        >
                                            ✓ {t('form.success')}
                                        </motion.div>
                                    )}
                                    <form onSubmit={handleSubmit} className="space-y-5">
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor="name">{t('form.name')}</Label>
                                                <Input
                                                    id="name"
                                                    required
                                                    value={form.name}
                                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="email">{t('form.email')}</Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    required
                                                    value={form.email}
                                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor="phone">{t('form.phone')}</Label>
                                                <Input
                                                    id="phone"
                                                    type="tel"
                                                    value={form.phone}
                                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="subject">{t('form.subject')}</Label>
                                                <Input
                                                    id="subject"
                                                    required
                                                    value={form.subject}
                                                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label htmlFor="message">{t('form.message')}</Label>
                                            <Textarea
                                                id="message"
                                                required
                                                rows={6}
                                                value={form.message}
                                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                                                className="mt-1"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            size="lg"
                                            disabled={sending}
                                            className="w-full rounded-full bg-bpb-yellow text-black shadow-lg shadow-bpb-yellow/20 hover:bg-bpb-yellow-dark sm:w-auto"
                                        >
                                            {sending ? t('form.sending') : t('form.submit')}
                                            <Send className="h-4 w-4" />
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
