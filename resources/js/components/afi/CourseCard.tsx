import { usePage } from '@inertiajs/react';
import { Clock } from 'lucide-react';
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
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const colors = colorMap[levelColorToken] ?? colorMap.green;

    return (
        <motion.div variants={fadeInUp} whileHover={{ y: -4 }} className="h-full">
            <Card className={cn('group h-full border-border/60 bg-card transition-all hover:shadow-lg', colors.ring, colors.shadow)}>
                <CardContent className="flex h-full flex-col p-6">
                    <div className={cn('mb-3 flex h-10 w-10 items-center justify-center rounded-lg transition', colors.numBg, colors.numText)}>
                        <span className="font-display text-lg font-bold">{index + 1}</span>
                    </div>
                    <h4 className="font-display text-lg font-bold leading-tight">{locale === 'en' ? course.name_en : course.name_es}</h4>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {locale === 'en' ? course.summary_en : course.summary_es}
                    </p>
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
