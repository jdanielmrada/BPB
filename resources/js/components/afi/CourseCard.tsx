import { usePage } from '@inertiajs/react';
import { Clock, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { Card, CardContent } from '@/components/ui/card';
import type { AfiCourseModel } from '@/types';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';

const colorMap: Record<string, { ring: string; shadow: string; numBg: string; numText: string }> = {
    green: {
        ring: 'hover:border-level-green/45',
        shadow: 'hover:shadow-[0_8px_24px_rgba(141,174,132,0.12)]',
        numBg: 'bg-level-green/10 group-hover:bg-level-green/20',
        numText: 'text-level-green-dark',
    },
    yellow: {
        ring: 'hover:border-level-yellow/50',
        shadow: 'hover:shadow-[0_8px_24px_rgba(228,197,110,0.15)]',
        numBg: 'bg-level-yellow/15 group-hover:bg-level-yellow/25',
        numText: 'text-level-yellow-dark',
    },
    black: {
        ring: 'hover:border-level-black/40',
        shadow: 'hover:shadow-[0_8px_24px_rgba(127,140,141,0.1)]',
        numBg: 'bg-level-black/10 group-hover:bg-level-black/20',
        numText: 'text-level-black-dark',
    },
};

export function CourseCard({ course, index = 0, levelColorToken = 'green' }: { course: AfiCourseModel; index?: number; levelColorToken?: string }) {
    const { props } = usePage();
    const { t } = useTranslation('afi');
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const colors = colorMap[levelColorToken] ?? colorMap.green;

    const hasRequirement = !!(course as any).requiere_nivel_id;
    const requiereNivel = (course as any).requiere_nivel ?? null;

    return (
        <motion.div variants={fadeInUp} whileHover={{ y: -4 }} className="h-full">
            <Card className={cn(
                'group h-full border-border/60 bg-card transition-all hover:shadow-lg',
                colors.ring,
                colors.shadow,
                hasRequirement && 'opacity-75'
            )}>
                <CardContent className="flex h-full flex-col p-6">
                    <div className="flex items-start justify-between">
                        <div className={cn('mb-3 flex h-10 w-10 items-center justify-center rounded-lg transition', colors.numBg, colors.numText)}>
                            <span className="font-display text-lg font-bold">{index + 1}</span>
                        </div>
                        {hasRequirement && (
                            <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
                                <Lock className="h-3 w-3" />
                                {t ? t('courses.locked') : 'Bloqueado'}
                            </div>
                        )}
                    </div>
                    <h4 className="font-display text-lg font-bold leading-tight">{locale === 'en' ? course.name_en : course.name_es}</h4>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {locale === 'en' ? course.summary_en : course.summary_es}
                    </p>
                    {hasRequirement && requiereNivel && (
                        <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                            {locale === 'es' ? 'Requiere completar' : 'Requires completing'}:{' '}
                            <strong>{locale === 'en' ? requiereNivel.name_en : requiereNivel.name_es}</strong>
                        </p>
                    )}
                    {course.duration_hours && (
                        <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {course.duration_hours}h
                        </div>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
}

export function CourseGrid({ courses, levelColorToken = 'green' }: { courses: AfiCourseModel[]; levelColorToken?: string }) {
    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
            {courses.map((course, i) => (
                <CourseCard key={course.id} course={course} index={i} levelColorToken={levelColorToken} />
            ))}
        </motion.div>
    );
}
