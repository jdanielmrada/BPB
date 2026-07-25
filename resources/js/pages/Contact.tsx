import { Head, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Facebook, Instagram, MapPin, MessageCircle, Phone, X, Youtube, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';

function TikTokIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
    );
}

function WhatsAppIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
        </svg>
    );
}

interface ContactSubject {
    label_es: string;
    label_en: string;
    order: number;
}

interface Props {
    whatsapp: string | null;
    subjects: ContactSubject[];
}

export default function Contact({ whatsapp, subjects }: Props) {
    const { t, i18n } = useTranslation('contact');
    const { props } = usePage();
    const site = (props as any).site_settings as Record<string, string> | undefined;

    const [showModal, setShowModal] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState<number>(0);
    const [name, setName] = useState('');
    const [message, setMessage] = useState('');
    const [sent, setSent] = useState(false);

    const sortedSubjects = [...subjects].sort((a, b) => a.order - b.order);
    const currentSubject = sortedSubjects[selectedSubject];

    const handleSend = () => {
        if (!whatsapp || !message.trim()) return;

        let text = '';
        if (currentSubject) {
            const label = i18n.language === 'en' ? currentSubject.label_en : currentSubject.label_es;
            text += `*${label}*\n`;
        }
        if (name.trim()) {
            text += `${name.trim()}\n`;
        }
        text += message.trim();

        const encoded = encodeURIComponent(text);
        const waUrl = `https://wa.me/${whatsapp}?text=${encoded}`;

        // Show success feedback briefly, then redirect in same tab
        setSent(true);
        setTimeout(() => {
            window.location.href = waUrl;
        }, 800);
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

            {/* Map — full width */}
            {site?.['map.embed_url'] && (
                <section data-nav-theme="light" className="py-16 lg:py-20 bg-muted/30">
                    <div className="container mx-auto px-4 lg:px-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            className="text-center mb-8"
                        >
                            <h2 className="font-display text-2xl font-bold md:text-3xl">
                                {t('info.location')}
                            </h2>
                            <p className="mt-2 text-muted-foreground">{site['church.address']}</p>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            className="overflow-hidden rounded-2xl shadow-xl border border-border/40"
                        >
                            <iframe
                                src={site['map.embed_url']}
                                width="100%"
                                height="400"
                                style={{ border: 0, display: 'block' }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Ubicación de la iglesia"
                            />
                        </motion.div>
                        <div className="text-center mt-4">
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site['church.address'] || '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <MapPin className="h-4 w-4" />
                                ¿No ves el mapa? Ábrelo en Google Maps →
                            </a>
                        </div>
                    </div>
                </section>
            )}

            {/* Two-column layout */}
            <section data-nav-theme="light" className="py-20 lg:py-24">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-3">
                        {/* LEFT COLUMN: Info */}
                        <motion.div
                            initial="hidden"
                            whileInView="show"
                            viewport={viewportOnce}
                            variants={staggerContainer}
                            className="space-y-6 lg:col-span-1"
                        >
                            {/* Schedule */}
                            <Card className="overflow-hidden bg-card text-foreground border border-foreground/10 dark:border-0 dark:bg-bpb-gradient-dark dark:text-white shadow-xl">
                                <CardContent className="p-6">
                                    <h3 className="mb-4 font-display text-lg font-bold">{t('info.schedule')}</h3>
                                    <ul className="space-y-3 text-sm text-foreground/80 dark:text-white/80">
                                        {site?.['schedule.sunday'] && (
                                            <li className="flex items-center gap-3">
                                                <Clock className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow shrink-0" />
                                                <span>{site['schedule.sunday']}</span>
                                            </li>
                                        )}
                                        {site?.['schedule.wednesday'] && (
                                            <li className="flex items-center gap-3">
                                                <Clock className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow shrink-0" />
                                                <span>{site['schedule.wednesday']}</span>
                                            </li>
                                        )}
                                        {site?.['schedule.friday'] && (
                                            <li className="flex items-center gap-3">
                                                <Clock className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow shrink-0" />
                                                <span>{site['schedule.friday']}</span>
                                            </li>
                                        )}
                                    </ul>
                                </CardContent>
                            </Card>

                            {/* Address + Phone in one card */}
                            {(site?.['church.address'] || site?.['church.phone']) && (
                                <Card className="overflow-hidden bg-card text-foreground border border-foreground/10 dark:border-0 dark:bg-bpb-gradient-dark dark:text-white shadow-xl">
                                    <CardContent className="p-6">
                                        <h3 className="mb-4 font-display text-lg font-bold">{t('info.contact')}</h3>
                                        <div className="space-y-3 text-sm text-foreground/80 dark:text-white/80">
                                            {site?.['church.address'] && (
                                                <div className="flex items-start gap-3">
                                                    <MapPin className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow shrink-0 mt-0.5" />
                                                    <span>{site['church.address']}</span>
                                                </div>
                                            )}
                                            {site?.['church.phone'] && (
                                                <div className="flex items-center gap-3">
                                                    <Phone className="h-4 w-4 text-bpb-yellow-dark dark:text-bpb-yellow shrink-0" />
                                                    <span>{site['church.phone']}</span>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Social */}
                            <Card className="overflow-hidden bg-card text-foreground border border-foreground/10 dark:border-0 dark:bg-bpb-gradient-dark dark:text-white shadow-xl">
                                <CardContent className="p-6">
                                    <h3 className="mb-4 font-display text-lg font-bold">
                                        {t('social.title')}
                                    </h3>
                                <div className="flex items-center gap-3">
                                    <a
                                        href={site?.['social.instagram'] || '#'}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={t('social.instagram')}
                                        className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-card text-foreground transition hover:border-bpb-green/50 hover:bg-bpb-green/5 hover:text-bpb-green-dark"
                                    >
                                        <Instagram className="h-4 w-4" />
                                    </a>
                                    <a
                                        href={site?.['social.facebook'] || '#'}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={t('social.facebook')}
                                        className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-card text-foreground transition hover:border-bpb-green/50 hover:bg-bpb-green/5 hover:text-bpb-green-dark"
                                    >
                                        <Facebook className="h-4 w-4" />
                                    </a>
                                    <a
                                        href={site?.['social.youtube'] || '#'}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={t('social.youtube')}
                                        className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-card text-foreground transition hover:border-bpb-green/50 hover:bg-bpb-green/5 hover:text-bpb-green-dark"
                                    >
                                        <Youtube className="h-4 w-4" />
                                    </a>
                                    <a
                                        href={site?.['social.tiktok'] || '#'}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="TikTok"
                                        className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-card text-foreground transition hover:border-bpb-green/50 hover:bg-bpb-green/5 hover:text-bpb-green-dark"
                                    >
                                        <TikTokIcon className="h-4 w-4" />
                                    </a>
                                    <a
                                        href={site?.['social.whatsapp'] || '#'}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="WhatsApp"
                                        className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-card text-foreground transition hover:border-bpb-green/50 hover:bg-bpb-green/5 hover:text-bpb-green-dark"
                                    >
                                        <WhatsAppIcon className="h-4 w-4" />
                                    </a>
                                </div>
                                </CardContent>
                            </Card>
                        </motion.div>

                        {/* RIGHT COLUMN: WhatsApp CTA */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={viewportOnce}
                            transition={{ duration: 0.5 }}
                            className="lg:col-span-2"
                        >
                            <Card className="border-2 border-[#25D366]/20 bg-green-50/50 dark:bg-green-950/10 dark:border-[#25D366]/30 overflow-hidden shadow-xl">
                                <CardContent className="p-8 md:p-12 flex flex-col items-center text-center">
                                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#25D366]/10">
                                        <MessageCircle className="h-10 w-10 text-[#25D366]" />
                                    </div>
                                    <h2 className="font-display text-3xl font-bold text-foreground dark:text-white md:text-4xl">
                                        {t('whatsapp.title')}
                                    </h2>
                                    <p className="mt-4 max-w-lg text-base text-foreground/70 dark:text-white/70">
                                        {t('whatsapp.subtitle')}
                                    </p>
                                    {whatsapp && (
                                        <p className="mt-4 flex items-center gap-2 text-sm text-foreground/60 dark:text-white/60">
                                            <Phone className="h-3.5 w-3.5" />
                                            {t('whatsapp.numberLabel')}: +{whatsapp}
                                        </p>
                                    )}
                                    <Button
                                        onClick={() => setShowModal(true)}
                                        size="lg"
                                        className="mt-8 h-14 rounded-full bg-[#25D366] px-10 text-base font-semibold text-white shadow-lg shadow-[#25D366]/30 hover:bg-[#128C7E] transition-colors"
                                    >
                                        <MessageCircle className="h-5 w-5" />
                                        {t('whatsapp.cta')}
                                    </Button>
                                    <p className="mt-4 text-xs text-foreground/50 dark:text-white/50">
                                        {t('whatsapp.responseTime')}
                                    </p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ duration: 0.2 }}
                            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-gray-900 shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4">
                                <h3 className="font-display text-lg font-bold text-foreground dark:text-white">
                                    {t('modal.title')}
                                </h3>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                {sortedSubjects.length > 0 && (
                                    <div>
                                        <Label className="mb-3 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {t('modal.selectSubject')}
                                        </Label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {sortedSubjects.map((subject, index) => {
                                                const label = i18n.language === 'en' ? subject.label_en : subject.label_es;
                                                const isActive = selectedSubject === index;
                                                return (
                                                    <button
                                                        key={index}
                                                        type="button"
                                                        onClick={() => setSelectedSubject(index)}
                                                        className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                                                            isActive
                                                                ? 'bg-foreground text-background dark:bg-white dark:text-black'
                                                                : 'bg-gray-100 text-foreground/70 hover:bg-gray-200 dark:bg-gray-800 dark:text-white/70 dark:hover:bg-gray-700'
                                                        }`}
                                                    >
                                                        {label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <Label htmlFor="wa-name">{t('modal.name')}</Label>
                                    <Input
                                        id="wa-name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder={t('modal.namePlaceholder')}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="wa-message">{t('modal.message')} *</Label>
                                    <Textarea
                                        id="wa-message"
                                        required
                                        rows={4}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder={t('modal.messagePlaceholder')}
                                        className="mt-1"
                                    />
                                </div>

                                <Button
                                    onClick={handleSend}
                                    disabled={!message.trim() || sent}
                                    className="w-full h-12 rounded-full bg-[#25D366] text-white font-semibold shadow-lg shadow-[#25D366]/20 hover:bg-[#128C7E] transition-colors disabled:opacity-70"
                                >
                                    {sent ? (
                                        <span className="flex items-center gap-2">
                                            <CheckCircle className="h-5 w-5" />
                                            ¡Abriendo WhatsApp!
                                        </span>
                                    ) : (
                                        <>
                                            <MessageCircle className="h-5 w-5" />
                                            {t('modal.send')}
                                        </>
                                    )}
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </PublicLayout>
    );
}
