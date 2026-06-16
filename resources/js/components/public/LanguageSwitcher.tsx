import { Languages } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { SharedData } from '@/types';
import { cn } from '@/lib/utils';

const labels: Record<'es' | 'en', { label: string; flag: string }> = {
    es: { label: 'ES', flag: '🇪🇸' },
    en: { label: 'EN', flag: '🇺🇸' },
};

export function LanguageSwitcher({ scrolled = true }: { scrolled?: boolean }) {
    const { t } = useTranslation('nav');
    const { props } = usePage<SharedData>();
    const current = (props.locale ?? 'es') as 'es' | 'en';

    const switchTo = (locale: 'es' | 'en') => {
        if (locale === current) return;
        router.get(`/lang/${locale}`, {}, { preserveScroll: true });
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "gap-2 rounded-full border px-3 transition-colors",
                        scrolled
                            ? "border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] text-[var(--navbar-text)] hover:bg-[var(--navbar-active-bg)]/80 hover:text-[var(--navbar-text-active)]"
                            : "border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                    )}
                    aria-label={t('language')}
                >
                    <Languages className="h-4 w-4" />
                    <span className="text-sm font-semibold tracking-wide">{labels[current].flag}</span>
                    <span className="hidden text-sm font-medium md:inline">{labels[current].label}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[140px]">
                <DropdownMenuItem
                    onClick={() => switchTo('es')}
                    className={current === 'es' ? 'bg-accent text-accent-foreground' : ''}
                >
                    <span className="mr-2">🇪🇸</span> {t('spanish')}
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => switchTo('en')}
                    className={current === 'en' ? 'bg-accent text-accent-foreground' : ''}
                >
                    <span className="mr-2">🇺🇸</span> {t('english')}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
