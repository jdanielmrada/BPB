import { Head, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Mail, Phone, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionTitle } from '@/components/public/SectionTitle';
import { CtaSection } from '@/components/public/CtaSection';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';

interface PastorItem {
    id: number;
    nombres: string;
    apellidos: string;
    nombre_completo: string;
    email: string | null;
    telefono: string | null;
    profesion: string | null;
}

interface Props {
    pastores: PastorItem[];
}

const pastorColors = [
    'from-bpb-yellow/20 to-bpb-green/5 border-bpb-yellow/30',
    'from-bpb-green/20 to-bpb-yellow/5 border-bpb-green/30',
    'from-bpb-yellow/10 to-bpb-green/15 border-bpb-yellow/20',
];

export default function NuestrosPastores({ pastores }: Props) {
    const { t } = useTranslation('pastores');
    const { props } = usePage();
    const site = (props as any).site_settings as Record<string, string> | undefined;
    const img1 = site?.['pastores.imagen_1'] || '/images/pastores/pastor1.jpeg';
    const img2 = site?.['pastores.imagen_2'] || '/images/pastores/pastor2.jpeg';

    return (
        <PublicLayout>
            <Head title={t('meta.title')}>
                <meta name="description" content={t('meta.description')} />
            </Head>

            {/* Hero */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero pt-32 pb-20 text-foreground dark:text-white md:pt-40 transition-colors duration-300">
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-yellow/10 blur-3xl" />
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

            {/* Imágenes decorativas de pastores */}
            <section data-nav-theme="light" className="relative -mt-16 pb-8">
                <div className="container mx-auto px-4 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={viewportOnce}
                        className="grid grid-cols-2 gap-4 max-w-2xl mx-auto"
                    >
                        <div className="overflow-hidden rounded-2xl shadow-lg border-4 border-white dark:border-gray-800 aspect-[4/5]">
                            <img
                                src={img1}
                                alt="Pastores BPB"
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                        <div className="overflow-hidden rounded-2xl shadow-lg border-4 border-white dark:border-gray-800 aspect-[4/5] mt-8">
                            <img
                                src={img2}
                                alt="Pastores BPB"
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Pastores Grid */}
            <section data-nav-theme="light" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <SectionTitle
                        eyebrow={t('grid.eyebrow')}
                        title={t('grid.title')}
                        subtitle={pastores.length > 0 ? t('grid.subtitle') : t('grid.empty')}
                    />

                    {pastores.length > 0 ? (
                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="show"
                            viewport={viewportOnce}
                            className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {pastores.map((pastor, i) => (
                                <motion.div
                                    key={pastor.id}
                                    variants={fadeInUp}
                                    className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-8 shadow-sm transition hover:shadow-xl ${pastorColors[i % pastorColors.length]}`}
                                >
                                    <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-bpb-yellow/10 transition group-hover:scale-150" />

                                    <div className="relative">
                                        {/* Avatar placeholder */}
                                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-bpb-yellow/20 text-bpb-yellow-dark">
                                            <User className="h-10 w-10" />
                                        </div>

                                        <h3 className="font-display text-2xl font-bold text-foreground dark:text-white">
                                            {pastor.nombre_completo}
                                        </h3>

                                        {pastor.profesion && (
                                            <p className="mt-2 text-sm font-medium text-bpb-yellow-dark">
                                                {pastor.profesion}
                                            </p>
                                        )}

                                        <div className="mt-5 space-y-3 border-t border-foreground/10 pt-5">
                                            {pastor.email && (
                                                <a
                                                    href={`mailto:${pastor.email}`}
                                                    className="flex items-center gap-2 text-sm text-muted-foreground transition hover:text-bpb-green-dark"
                                                >
                                                    <Mail className="h-4 w-4 shrink-0" />
                                                    {pastor.email}
                                                </a>
                                            )}
                                            {pastor.telefono && (
                                                <a
                                                    href={`tel:${pastor.telefono}`}
                                                    className="flex items-center gap-2 text-sm text-muted-foreground transition hover:text-bpb-green-dark"
                                                >
                                                    <Phone className="h-4 w-4 shrink-0" />
                                                    {pastor.telefono}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={viewportOnce}
                            className="py-16 text-center"
                        >
                            <User className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
                            <p className="text-muted-foreground">{t('grid.empty')}</p>
                        </motion.div>
                    )}
                </div>
            </section>

            <CtaSection
                title={t('cta.title')}
                body={t('cta.body')}
                primary={{ label: t('cta.primaryCta'), href: route('contact') }}
                secondary={{ label: t('cta.secondaryCta'), href: route('ministerios') }}
            />
        </PublicLayout>
    );
}
