import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { LanguageSwitcher } from '@/components/public/LanguageSwitcher';
import { ThemeToggle } from '@/components/public/ThemeToggle';
import { useNavTheme, type NavTheme } from '@/hooks/use-nav-theme';
import { cn } from '@/lib/utils';

const navKeys: Array<{ key: 'home' | 'about' | 'afi' | 'events' | 'contact'; routeName: string }> = [
    { key: 'home', routeName: 'home' },
    { key: 'about', routeName: 'about' },
    { key: 'afi', routeName: 'afi.index' },
    { key: 'events', routeName: 'events.index' },
    { key: 'contact', routeName: 'contact' },
];

/** Map a "section under navbar" theme to text/background classes for the navbar. */
function navStyle(theme: NavTheme) {
    if (theme === 'light') {
        return {
            // On a light section -> dark text, subtle light bg with subtle border
            text: 'text-[var(--navbar-text-active)]',
            textMuted: 'text-[var(--navbar-text-muted)] hover:text-[var(--navbar-text-active)]',
            active: 'bg-[var(--navbar-active-bg)] ring-[var(--navbar-border)] text-[var(--navbar-text-active)]',
            // The scrolled bar should look like the rest of the brand: cream/translucent
            bar: 'border-b border-[var(--navbar-border)] bg-[var(--navbar-bg)] backdrop-blur-xl',
            logoBg: 'bg-[var(--navbar-logo-bg)]',
            logoFilter: 'var(--logo-filter)',
            menuTrigger: 'text-[var(--navbar-text)] hover:bg-[var(--navbar-active-bg)]',
            border: 'border-[var(--navbar-border)]',
        };
    }
    // theme === 'dark' (section is dark)
    return {
        text: 'text-white',
        textMuted: 'text-white/75 hover:text-white',
        active: 'bg-white/12 ring-1 ring-white/15 text-white',
        bar: 'border-b border-white/10 bg-black/60 backdrop-blur-xl',
        logoBg: 'bg-bpb-gradient-dark',
        logoFilter: 'none',
        menuTrigger: 'text-white hover:bg-white/10',
        border: 'border-white/10',
    };
}

export function Navbar() {
    const { t } = useTranslation('nav');
    const { url, props } = usePage();
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const sectionTheme = useNavTheme(80);
    const s = navStyle(sectionTheme);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 16);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        setOpen(false);
    }, [url]);

    const isActive = (routeName: string) => {
        const current = url.split('?')[0];
        if (routeName === 'home') return current === '/';
        return current.startsWith(`/${routeName}`) || current.includes(routeName.replace('.', '/'));
    };

    return (
        <motion.header
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={cn(
                'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-in-out',
                scrolled ? s.bar : 'bg-transparent',
            )}
        >
            <nav className={cn(
                'container mx-auto flex items-center justify-between px-4 lg:px-8 transition-all duration-500 ease-in-out',
                scrolled ? 'h-16' : 'h-28'
            )}>
                {/* Logo */}
                <Link href={route('home')} className="group flex items-center gap-3">
                    <div className={cn(
                        'relative flex items-center justify-center overflow-hidden rounded-xl ring-1 transition-all duration-500 ease-in-out group-hover:ring-bpb-yellow/60',
                        scrolled ? 'h-11 w-11' : 'h-18 w-18',
                        s.logoBg,
                        s.border,
                    )}>
                        <img
                            src="/images/logo-bpb-white.png"
                            alt="BPB"
                            className={cn(
                                'object-contain transition-all duration-500 ease-in-out',
                                scrolled ? 'h-7 w-7' : 'h-11 w-11'
                            )}
                            style={{ filter: s.logoFilter }}
                            loading="eager"
                        />
                    </div>
                    <div className="hidden flex-col leading-tight sm:flex">
                        <span className={cn(
                            'font-display font-bold tracking-tight transition-all duration-500 ease-in-out',
                            scrolled ? 'text-lg' : 'text-2xl',
                            s.text
                        )}>
                            BPB
                        </span>
                        <span className={cn(
                            'uppercase tracking-[0.18em] transition-all duration-500 ease-in-out',
                            scrolled ? 'text-[8px]' : 'text-[10px]',
                            s.textMuted
                        )}>
                            {t('home') === 'Home' ? 'Blessed to Bless' : 'Bendecidos para Bendecir'}
                        </span>
                    </div>
                </Link>

                {/* Desktop nav */}
                <ul className="hidden items-center gap-1 lg:flex">
                    {navKeys.map((item) => (
                        <li key={item.key}>
                            <Link
                                href={route(item.routeName)}
                                className={cn(
                                    'group relative inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors duration-300',
                                    isActive(item.routeName) ? s.text : s.textMuted,
                                )}
                            >
                                {t(item.key)}
                                {isActive(item.routeName) && (
                                    <motion.span
                                        layoutId="nav-active"
                                        className={cn('absolute inset-0 -z-10 rounded-full ring-1 transition-colors duration-300', s.active)}
                                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                    />
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Right side */}
                <div className="flex items-center gap-2">
                    <div className="hidden items-center gap-2 md:flex">
                        <ThemeToggle theme={sectionTheme} scrolled={scrolled} />
                        <LanguageSwitcher theme={sectionTheme} scrolled={scrolled} />
                    </div>
                    <Button
                        asChild
                        size="sm"
                        className="hidden rounded-full bg-bpb-yellow px-5 font-semibold text-black shadow-lg shadow-bpb-yellow/25 hover:bg-bpb-yellow-dark lg:inline-flex"
                    >
                        <Link href={route('contact')}>
                            {t('contact')}
                        </Link>
                    </Button>

                    {/* Mobile menu */}
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={cn('lg:hidden', s.menuTrigger)}
                                aria-label={t('openMenu')}
                            >
                                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-full max-w-sm border-l-[var(--navbar-border)] bg-[var(--mobile-menu-bg)] p-0 text-[var(--foreground)] backdrop-blur-xl">
                            <SheetHeader className="border-b border-[var(--navbar-border)] p-6">
                                <SheetTitle className="flex items-center gap-3 text-[var(--foreground)]">
                                    <img
                                        src="/images/logo-bpb-white.png"
                                        alt="BPB"
                                        className="h-8 w-8 object-contain"
                                        style={{ filter: 'var(--logo-filter)' }}
                                    />
                                    <span className="font-display text-2xl font-bold">BPB</span>
                                </SheetTitle>
                            </SheetHeader>
                            <div className="flex flex-col gap-1 p-4">
                                {navKeys.map((item, i) => (
                                    <motion.div
                                        key={item.key}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <Link
                                            href={route(item.routeName)}
                                            className={cn(
                                                'flex items-center rounded-xl px-4 py-3 text-base font-medium transition',
                                                isActive(item.routeName)
                                                    ? 'bg-bpb-yellow/10 text-bpb-yellow-dark font-semibold'
                                                    : 'text-foreground/80 hover:bg-foreground/5 hover:text-foreground',
                                            )}
                                        >
                                            {t(item.key)}
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                            <div className="absolute inset-x-0 bottom-0 border-t border-[var(--navbar-border)] p-4 bg-[var(--mobile-menu-bg)]">
                                <div className="mb-3 flex items-center justify-center gap-3 lg:hidden">
                                    <ThemeToggle theme={sectionTheme} scrolled={scrolled} />
                                    <LanguageSwitcher theme={sectionTheme} scrolled={scrolled} />
                                </div>
                                <Button
                                    asChild
                                    className="w-full rounded-full bg-bpb-yellow text-black hover:bg-bpb-yellow-dark"
                                >
                                    <Link href={route('contact')}>
                                        {t('contact')}
                                    </Link>
                                </Button>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </nav>
            <AnimatePresence>
                {scrolled && (
                    <motion.div
                        key="gradient-line"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        exit={{ scaleX: 0 }}
                        transition={{ duration: 0.4 }}
                        className="h-px origin-left bg-gradient-to-r from-bpb-green via-bpb-yellow to-transparent"
                    />
                )}
            </AnimatePresence>
        </motion.header>
    );
}
