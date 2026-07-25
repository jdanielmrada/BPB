import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SectionTitle } from '@/components/public/SectionTitle';
import { CourseGrid } from '@/components/afi/CourseCard';
import AfiWhatsAppModal from '@/components/afi/AfiWhatsAppModal';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { AfiLevelModel } from '@/types';

interface Props {
    level: AfiLevelModel;
    otherLevels: AfiLevelModel[];
}

const colorClasses: Record<AfiLevelModel['color_token'], { gradient: string; text: string; ring: string; chip: string; hoverBorder: string }> = {
    green: {
        gradient: 'from-level-green/30 via-level-green/10 to-transparent',
        text: 'text-level-green-dark',
        ring: 'ring-level-green/30',
        chip: 'bg-level-green/15 text-level-green-dark border-level-green/40',
        hoverBorder: 'hover:border-level-green/40',
    },
    yellow: {
        gradient: 'from-level-yellow/40 via-level-yellow/10 to-transparent',
        text: 'text-level-yellow-dark',
        ring: 'ring-level-yellow/50',
        chip: 'bg-level-yellow/20 text-level-yellow-dark border-level-yellow/50',
        hoverBorder: 'hover:border-level-yellow/50',
    },
    black: {
        gradient: 'from-level-black/30 via-level-black/10 to-transparent',
        text: 'text-level-black-dark',
        ring: 'ring-level-black/30',
        chip: 'bg-level-black/15 text-level-black-dark border-level-black/40',
        hoverBorder: 'hover:border-level-black/40',
    },
};

const hoverBorders: Record<AfiLevelModel['color_token'], string> = {
    green: 'hover:border-level-green/40',
    yellow: 'hover:border-level-yellow/50',
    black: 'hover:border-level-black/40',
};

export default function AfiLevel({ level, otherLevels }: Props) {
    const { t } = useTranslation('afi');
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const site = (props as any).site_settings as Record<string, string> | undefined;
    const whatsapp = site?.['whatsapp.number'] || null;

    const colors = colorClasses[level.color_token];

    return (
        <PublicLayout>
            <Head title={`${locale === 'en' ? level.name_en : level.name_es} | ${t('meta.title')}`}>
                <meta name="description" content={locale === 'en' ? level.description_en : level.description_es} />
            </Head>

            {/* Header */}
            <section data-nav-theme="light" className={cn('relative isolate overflow-hidden bg-gradient-to-br py-20 pt-32 md:pt-40', colors.gradient)}>
                <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-bpb-yellow/10 blur-3xl" />
                <div className="container relative mx-auto px-4 lg:px-8">
                    {/* Breadcrumb */}
                    <motion.nav
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
                    >
                        <Link href={route('afi.index')} className="transition hover:text-foreground">
                            AFI
                        </Link>
                        <span>/</span>
                        <span className="font-semibold text-foreground truncate">{locale === 'en' ? level.name_en : level.name_es}</span>
                    </motion.nav>

                    <motion.div
                        initial="hidden"
                        animate="show"
                        variants={staggerContainer}
                        className="max-w-3xl"
                    >
                        <motion.div variants={fadeInUp} className="mb-4 flex flex-wrap items-center gap-3">
                            <Badge variant="outline" className={cn('border font-bold tracking-wide', colors.chip)}>
                                {t('level.objectives').includes('objetivos') ? 'Nivel' : 'Level'} {level.order}
                            </Badge>
                            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                {level.duration_weeks} {t('level.weeks')}
                            </span>
                        </motion.div>
                        <motion.h1 variants={fadeInUp} className={cn('font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl lg:text-7xl break-words', colors.text)}>
                            {locale === 'en' ? level.name_en : level.name_es}
                        </motion.h1>
                        <motion.p variants={fadeInUp} className="mt-3 text-lg font-medium uppercase tracking-wide text-muted-foreground">
                            {locale === 'en' ? level.tagline_en : level.tagline_es}
                        </motion.p>
                        <motion.p variants={fadeInUp} className="mt-6 max-w-2xl text-base leading-relaxed md:text-lg">
                            {locale === 'en' ? level.description_en : level.description_es}
                        </motion.p>
                        <motion.div variants={fadeInUp} className="mt-8 flex flex-wrap gap-3">
                            <AfiWhatsAppModal
                                whatsapp={whatsapp}
                                contextType="Nivel AFI"
                                contextName={locale === 'en' ? level.name_en : level.name_es}
                                triggerLabel={t('cta.primaryCta')}
                                triggerClassName="rounded-full bg-foreground px-8 text-background hover:opacity-90"
                            />
                            <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                                <Link href={route('afi.index')}>
                                    <ArrowLeft className="h-4 w-4" />
                                    {t('common:actions.backToAfi')}
                                </Link>
                            </Button>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Objectives */}
            {(locale === 'en' ? level.objectives_en : level.objectives_es) && (
                <section data-nav-theme="light" className="py-20 lg:py-24">
                    <div className="container mx-auto px-4 lg:px-8">
                        <div className="grid items-center gap-12 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <SectionTitle
                                    eyebrow={<span className="inline-flex items-center gap-2"><Sparkles className="h-3.5 w-3.5" /> {t('level.objectives')}</span>}
                                    title={t('level.objectives')}
                                    align="left"
                                />
                            </div>
                            <motion.ul
                                initial="hidden"
                                whileInView="show"
                                viewport={viewportOnce}
                                variants={staggerContainer}
                                className="space-y-3 lg:col-span-8"
                            >
                                {(locale === 'en' ? level.objectives_en : level.objectives_es)!.split("\n").filter(Boolean).map((objective, i) => (
                                    <motion.li
                                        key={i}
                                        variants={fadeInUp}
                                        className={cn("flex items-start gap-3 rounded-xl border border-border/60 bg-card p-4 transition", colors.hoverBorder)}
                                    >
                                        <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full', level.color_token === 'green' ? 'bg-level-green/15 text-level-green-dark' : level.color_token === 'yellow' ? 'bg-level-yellow/20 text-level-yellow-dark' : 'bg-level-black/15 text-level-black-dark')}>
                                            <Check className="h-4 w-4" />
                                        </span>
                                        <p className="text-sm leading-relaxed md:text-base">{objective.replace(/^[•\-]\s*/, '')}</p>
                                    </motion.li>
                                ))}
                            </motion.ul>
                        </div>
                    </div>
                </section>
            )}

            {/* Courses */}
            {level.courses && level.courses.length > 0 && (
                <section data-nav-theme="light" className="bg-bpb-cream py-20 lg:py-28">
                    <div className="container mx-auto px-4 lg:px-8">
                        <SectionTitle
                            eyebrow={<span className="inline-flex items-center gap-2"><BookOpen className="h-3.5 w-3.5" /> {t('level.coursesTitle')}</span>}
                            title={t('level.coursesTitle')}
                            subtitle={t('level.courseCount', { count: level.courses.length })}
                        />
                        <CourseGrid courses={level.courses} levelColorToken={level.color_token} />
                    </div>
                </section>
            )}

            {/* Other levels */}
            {otherLevels.length > 0 && (
                <section data-nav-theme="light" className="py-20 lg:py-24">
                    <div className="container mx-auto px-4 lg:px-8">
                        <SectionTitle title={t('timeline.eyebrow') === 'Niveles de formación' ? 'Sigue caminando' : 'Keep walking'} />
                        <div className="grid gap-4 md:grid-cols-2">
                            {otherLevels.map((other) => (
                                <Link
                                    key={other.id}
                                    href={route('afi.level', other.slug)}
                                    className={cn(
                                        "group flex items-center gap-4 rounded-2xl border border-border/60 bg-card p-6 transition hover:shadow-lg",
                                        hoverBorders[other.color_token] ?? hoverBorders.green
                                    )}
                                >
                                    <div className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-xl font-display text-2xl font-bold', other.color_token === 'green' ? 'bg-level-green/15 text-level-green-dark' : other.color_token === 'yellow' ? 'bg-level-yellow/20 text-level-yellow-dark' : 'bg-level-black/15 text-level-black-dark')}>
                                        0{other.order}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-display text-xl font-bold">{locale === 'en' ? other.name_en : other.name_es}</p>
                                        <p className="text-sm text-muted-foreground">{locale === 'en' ? other.tagline_en : other.tagline_es}</p>
                                    </div>
                                    <ArrowRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-foreground" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section data-nav-theme="light" className="bg-bpb-cream py-20">
                <div className="container mx-auto px-4 lg:px-8 text-center">
                    <h2 className="font-display text-2xl font-bold md:text-3xl">{t('cta.title')}</h2>
                    <p className="mt-4 max-w-xl mx-auto text-muted-foreground">{t('cta.body')}</p>
                    <div className="mt-8 flex justify-center">
                        <AfiWhatsAppModal
                            whatsapp={whatsapp}
                            contextType="Nivel AFI"
                            contextName={locale === 'en' ? level.name_en : level.name_es}
                            triggerLabel={t('cta.primaryCta')}
                            triggerClassName="rounded-full bg-[#25D366] px-10 h-14 text-base font-semibold text-white shadow-lg shadow-[#25D366]/30 hover:bg-[#128C7E]"
                        />
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
