import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { BookOpen, Heart, Sparkles, Target, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionTitle } from '@/components/public/SectionTitle';
import { CtaSection } from '@/components/public/CtaSection';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';

const missionIcons = [BookOpen, Heart, Users, Sparkles];

export default function MissionVision() {
    const { t } = useTranslation('missionVision');

    const valueKeys = ['bible', 'worship', 'family', 'unity'] as const;
    const stepKeys = ['evangelism', 'affirmation', 'formation', 'integration'] as const;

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
                        <motion.figure
                            variants={fadeInUp}
                            className="mt-10 max-w-xl border-l-2 border-bpb-yellow-dark/60 dark:border-bpb-yellow/60 pl-4"
                        >
                            <blockquote className="font-display text-base italic leading-relaxed text-foreground/90 dark:text-white/90 md:text-lg">
                                "{t('verse.text')}"
                            </blockquote>
                            <figcaption className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow">
                                — {t('verse.ref')}
                            </figcaption>
                        </motion.figure>
                    </motion.div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background dark:to-black/50 pointer-events-none" />
            </section>

            {/* Vision */}
            <section data-nav-theme="light" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid items-center gap-12 lg:grid-cols-12">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={viewportOnce}
                            transition={{ duration: 0.6 }}
                            className="lg:col-span-5"
                        >
                            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-br from-bpb-yellow/30 via-bpb-green/20 to-bpb-yellow/10 shadow-2xl">
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.15),transparent_70%)]" />
                                <div className="relative flex h-full flex-col items-center justify-center p-12 text-center">
                                    <Target className="mb-4 h-12 w-12 text-white/30" />
                                    <span className="font-display text-6xl font-bold text-white/20 md:text-7xl">{t('vision.label')}</span>
                                </div>
                            </div>
                        </motion.div>
                        <div className="lg:col-span-7">
                            <SectionTitle
                                eyebrow={t('vision.eyebrow')}
                                title={t('vision.title')}
                                align="left"
                            />
                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={viewportOnce}
                                transition={{ delay: 0.3 }}
                                className="space-y-4 text-base leading-relaxed text-muted-foreground"
                            >
                                <p>{t('vision.body')}</p>
                                <p>{t('vision.body2')}</p>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission */}
            <section data-nav-theme="light" className="bg-bpb-cream py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <SectionTitle
                        eyebrow={t('mission.eyebrow')}
                        title={t('mission.title')}
                        subtitle={t('mission.subtitle')}
                    />
                    <motion.ol
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="show"
                        viewport={viewportOnce}
                        className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2"
                    >
                        {stepKeys.map((step, i) => (
                            <motion.li
                                key={step}
                                variants={fadeInUp}
                                className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 shadow-sm transition hover:border-bpb-green/40 hover:shadow-lg"
                            >
                                <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-bpb-green/10 transition group-hover:scale-150" />
                                <div className="relative">
                                    <span className="font-display text-4xl font-bold text-bpb-green/30">0{i + 1}</span>
                                    <h3 className="mt-2 font-display text-xl font-bold">{t(`mission.steps.${step}.title`)}</h3>
                                    <p className="mt-2 text-sm text-muted-foreground">{t(`mission.steps.${step}.desc`)}</p>
                                </div>
                            </motion.li>
                        ))}
                    </motion.ol>
                </div>
            </section>

            {/* Values */}
            <section data-nav-theme="light" className="py-20 lg:py-28">
                <div className="container mx-auto px-4 lg:px-8">
                    <SectionTitle
                        eyebrow={t('values.eyebrow')}
                        title={t('values.title')}
                        subtitle={t('values.subtitle')}
                    />
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="show"
                        viewport={viewportOnce}
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        {valueKeys.map((key, i) => {
                            const Icon = missionIcons[i];
                            return (
                                <motion.div
                                    key={key}
                                    variants={fadeInUp}
                                    className="group rounded-2xl border border-border/60 bg-card p-6 transition hover:border-bpb-yellow/40 hover:shadow-lg"
                                >
                                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-bpb-yellow/15 text-bpb-yellow-dark transition group-hover:scale-110 group-hover:rotate-3">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="font-display text-lg font-bold">{t(`values.items.${key}.title`)}</h3>
                                    <p className="mt-2 text-sm text-muted-foreground">{t(`values.items.${key}.body`)}</p>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>
            </section>

            <CtaSection
                title={t('cta.title')}
                body={t('cta.body')}
                primary={{ label: t('cta.primaryCta'), href: route('afi.index') }}
                secondary={{ label: t('cta.secondaryCta'), href: route('contact') }}
            />
        </PublicLayout>
    );
}
