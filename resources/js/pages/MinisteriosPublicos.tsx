import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, Church, Users, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionTitle } from '@/components/public/SectionTitle';
import { CtaSection } from '@/components/public/CtaSection';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';

interface MinisterioItem {
    id: number;
    nombre: string;
    descripcion: string | null;
    lider: {
        id: number;
        nombre_completo: string;
    } | null;
}

interface Props {
    ministerios: MinisterioItem[];
    total?: number;
    showAll?: boolean;
}

const cardGradients = [
    'from-bpb-green/15 to-bpb-yellow/5 border-bpb-green/20',
    'from-bpb-yellow/15 to-bpb-green/5 border-bpb-yellow/20',
    'from-bpb-green/10 to-transparent border-bpb-green/15',
    'from-bpb-yellow/10 to-transparent border-bpb-yellow/15',
];

const iconColors = [
    'bg-bpb-green/15 text-bpb-green-dark',
    'bg-bpb-yellow/15 text-bpb-yellow-dark',
    'bg-bpb-green/10 text-bpb-green-dark',
    'bg-bpb-yellow/10 text-bpb-yellow-dark',
];

export default function MinisteriosPublicos({ ministerios, total, showAll }: Props) {
    const { t } = useTranslation('ministerios');
    const displayTotal = total ?? ministerios.length;

    return (
        <PublicLayout>
            <Head title={t('meta.title')}>
                <meta name="description" content={t('meta.description')} />
            </Head>

            {/* Hero */}
            <section data-nav-theme="light" className="relative isolate overflow-hidden bg-bpb-gradient-hero pt-32 pb-20 text-foreground dark:text-white md:pt-40 transition-colors duration-300">
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-green/10 blur-3xl" />
                <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-bpb-yellow/15 blur-3xl" />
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

            {/* Ministerios Grid */}
            <section data-nav-theme="light" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <SectionTitle
                        eyebrow={t('grid.eyebrow')}
                        title={showAll ? t('grid.titleAll') : t('grid.title')}
                        subtitle={ministerios.length > 0 
                            ? (showAll 
                                ? `${displayTotal} ministerios` 
                                : t('grid.subtitle'))
                            : t('grid.empty')}
                    />

                    {ministerios.length > 0 ? (
                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="show"
                            viewport={viewportOnce}
                            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {ministerios.map((ministerio, i) => (
                                <motion.div
                                    key={ministerio.id}
                                    variants={fadeInUp}
                                    className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-8 shadow-sm transition hover:shadow-lg ${cardGradients[i % cardGradients.length]}`}
                                >
                                    <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-current opacity-5 transition group-hover:scale-150" />

                                    <div className="relative">
                                        <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl ${iconColors[i % iconColors.length]}`}>
                                            <Church className="h-7 w-7" />
                                        </div>

                                        <h3 className="font-display text-xl font-bold text-foreground dark:text-white">
                                            {ministerio.nombre}
                                        </h3>

                                        {ministerio.descripcion && (
                                            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                                {ministerio.descripcion}
                                            </p>
                                        )}

                                        {ministerio.lider && (
                                            <div className="mt-5 flex items-center gap-3 border-t border-foreground/10 pt-5">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-bpb-yellow/20 text-bpb-yellow-dark">
                                                    <Users className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                                        {t('grid.leader')}
                                                    </p>
                                                    <p className="text-sm font-semibold text-foreground dark:text-white">
                                                        {ministerio.lider.nombre_completo}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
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
                            <Church className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
                            <p className="text-muted-foreground">{t('grid.empty')}</p>
                        </motion.div>
                    )}

                    {/* Ver más / Volver */}
                    <div className="text-center mt-10">
                        {!showAll && displayTotal > 6 ? (
                            <Link
                                href={route('ministerios.todos')}
                                className="inline-flex items-center gap-2 rounded-full bg-bpb-yellow px-8 py-3 font-semibold text-black shadow-lg shadow-bpb-yellow/25 transition hover:bg-bpb-yellow-dark"
                            >
                                Ver todos los ministerios ({displayTotal})
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        ) : showAll && (
                            <Link
                                href={route('ministerios')}
                                className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-8 py-3 font-semibold text-foreground transition hover:bg-foreground hover:text-background"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Volver
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* CTA — solo en la página principal */}
            {!showAll && (
            <section data-nav-theme="light" className="bg-bpb-cream py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={viewportOnce}
                        transition={{ duration: 0.5 }}
                    >
                        <SectionTitle
                            title={t('cta.title')}
                            subtitle={t('cta.subtitle')}
                        />
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                            <Link
                                href={route('contact')}
                                className="inline-flex items-center gap-2 rounded-full bg-bpb-yellow px-8 py-3 font-semibold text-black shadow-lg shadow-bpb-yellow/25 transition hover:bg-bpb-yellow-dark"
                            >
                                {t('cta.primaryCta')}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href={route('pastores')}
                                className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-8 py-3 font-semibold text-foreground transition hover:bg-foreground hover:text-background"
                            >
                                {t('cta.secondaryCta')}
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
            )}

        </PublicLayout>
    );
}
