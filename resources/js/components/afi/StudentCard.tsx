import { usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import type { AfiStudentModel } from '@/types';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';

function getInitials(name: string) {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();
}

const levelColor: Record<string, string> = {
    green: 'bg-level-green/15 text-level-green-dark',
    yellow: 'bg-level-yellow/20 text-level-yellow-dark',
    black: 'bg-level-black/15 text-level-black-dark',
};

const lineGradient: Record<string, string> = {
    green: 'from-level-green/40 to-level-green',
    yellow: 'from-level-yellow/50 to-level-yellow',
    black: 'from-level-black/40 to-level-black',
};

export function StudentCard({ student, index = 0 }: { student: AfiStudentModel; index?: number }) {
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const levelSlug = student.level?.slug ?? '';
    const colorToken = student.level?.color_token ?? 'green';

    return (
        <motion.div variants={fadeInUp} whileHover={{ y: -4 }} className="h-full">
            <Card className="group relative h-full overflow-hidden border-border/60 bg-card transition-all hover:border-bpb-yellow/40 hover:shadow-lg">
                <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", lineGradient[colorToken] ?? lineGradient.green)} />
                <CardContent className="flex h-full flex-col p-6">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-14 w-14 ring-2 ring-bpb-yellow/30 ring-offset-2 ring-offset-background">
                            <AvatarFallback className="bg-bpb-gradient-dark font-display text-lg font-bold text-white">
                                {getInitials(student.full_name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <p className="truncate font-display text-lg font-bold leading-tight">
                                {student.full_name}
                            </p>
                            {student.level && (
                                <span className={cn('mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider', levelColor[colorToken])}>
                                    {locale === 'en' ? student.level.name_en : student.level.name_es}
                                </span>
                            )}
                        </div>
                    </div>

                    {(locale === 'en' ? student.testimony_en : student.testimony_es) && (
                        <div className="relative mt-4 flex-1">
                            <Quote className="absolute -left-1 -top-1 h-5 w-5 text-bpb-yellow opacity-50" />
                            <p className="pl-6 text-sm leading-relaxed text-muted-foreground">
                                "{locale === 'en' ? student.testimony_en : student.testimony_es}"
                            </p>
                        </div>
                    )}

                    <p className="mt-4 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">
                        {locale === 'es' ? 'Desde' : 'Since'} {new Date(student.joined_at).getFullYear()}
                    </p>
                </CardContent>
            </Card>
        </motion.div>
    );
}

export function StudentGrid({ students }: { students: AfiStudentModel[] }) {
    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
            {students.map((student, i) => (
                <StudentCard key={student.id} student={student} index={i} />
            ))}
        </motion.div>
    );
}
