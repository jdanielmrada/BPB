import { Link, usePage } from '@inertiajs/react';
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/public/LanguageSwitcher';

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

export function Footer() {
    const { t } = useTranslation(['footer', 'nav', 'common']);
    const { props } = usePage();
    const locale = (props.locale ?? 'es') as 'es' | 'en';
    const site = (props as any).site_settings as Record<string, string> | undefined;

    return (
        <footer className="relative overflow-hidden bg-background text-foreground dark:bg-bpb-gradient-dark dark:text-white transition-colors duration-300">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-bpb-yellow-dark/50 dark:via-bpb-yellow to-transparent" />
            <div className="container mx-auto px-4 py-16 lg:px-8 lg:py-20">
                <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href={route('home')} className="mb-4 inline-flex items-center gap-3">
                            <img src="/images/logo-bpb-white.png" alt="BPB" className="h-10 w-10 object-contain" style={{ filter: 'var(--logo-filter)' }} />
                            <span className="font-display text-2xl font-bold">BPB</span>
                        </Link>
                        <p className="mb-6 max-w-xs text-sm leading-relaxed text-foreground/70 dark:text-white/70">{t('description')}</p>
                        <div className="flex items-center gap-3">
                            <a
                                href={site?.['social.instagram'] || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-foreground/10 text-foreground dark:bg-white/5 dark:ring-white/10 dark:text-white transition hover:bg-bpb-yellow/10 dark:hover:bg-bpb-yellow/10 hover:ring-bpb-yellow/50 dark:hover:ring-bpb-yellow/50"
                                aria-label="Instagram"
                            >
                                <Instagram className="h-4 w-4" />
                            </a>
                            <a
                                href={site?.['social.facebook'] || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-foreground/10 text-foreground dark:bg-white/5 dark:ring-white/10 dark:text-white transition hover:bg-bpb-yellow/10 dark:hover:bg-bpb-yellow/10 hover:ring-bpb-yellow/50 dark:hover:ring-bpb-yellow/50"
                                aria-label="Facebook"
                            >
                                <Facebook className="h-4 w-4" />
                            </a>
                            <a
                                href={site?.['social.youtube'] || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-foreground/10 text-foreground dark:bg-white/5 dark:ring-white/10 dark:text-white transition hover:bg-bpb-yellow/10 dark:hover:bg-bpb-yellow/10 hover:ring-bpb-yellow/50 dark:hover:ring-bpb-yellow/50"
                                aria-label="YouTube"
                            >
                                <Youtube className="h-4 w-4" />
                            </a>
                            <a
                                href={site?.['social.tiktok'] || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-foreground/10 text-foreground dark:bg-white/5 dark:ring-white/10 dark:text-white transition hover:bg-bpb-yellow/10 dark:hover:bg-bpb-yellow/10 hover:ring-bpb-yellow/50 dark:hover:ring-bpb-yellow/50"
                                aria-label="TikTok"
                            >
                                <TikTokIcon className="h-4 w-4" />
                            </a>
                            <a
                                href={site?.['social.whatsapp'] || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-foreground/10 text-foreground dark:bg-white/5 dark:ring-white/10 dark:text-white transition hover:bg-bpb-yellow/10 dark:hover:bg-bpb-yellow/10 hover:ring-bpb-yellow/50 dark:hover:ring-bpb-yellow/50"
                                aria-label="WhatsApp"
                            >
                                <WhatsAppIcon className="h-4 w-4" />
                            </a>
                        </div>
                    </div>

                    {/* Navigation */}
                    <div>
                        <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow">
                            {t('sections.navigation')}
                        </h3>
                        <ul className="space-y-3 text-sm text-foreground/70 dark:text-white/70">
                            <li><Link href={route('home')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:home')}</Link></li>
                            <li><Link href={route('about')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:about')}</Link></li>
                            <li><Link href={route('mision-vision')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:misionVision')}</Link></li>
                            <li><Link href={route('pastores')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:pastores')}</Link></li>
                            <li><Link href={route('ministerios')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:ministerios')}</Link></li>
                            <li><Link href={route('afi.index')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:afi')}</Link></li>
                            <li><Link href={route('events.index')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:events')}</Link></li>
                            <li><Link href={route('contact')} className="transition hover:text-foreground dark:hover:text-white">{t('nav:contact')}</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow">
                            {t('sections.contact')}
                        </h3>
                        <ul className="space-y-3 text-sm text-foreground/70 dark:text-white/70">
                            <li className="flex items-start gap-2">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bpb-yellow-dark dark:text-bpb-yellow" />
                                <span>{site?.['church.address'] || t('address')}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone className="h-4 w-4 shrink-0 text-bpb-yellow-dark dark:text-bpb-yellow" />
                                <a href={`tel:${site?.['church.phone'] || ''}`} className="transition hover:text-foreground dark:hover:text-white">{site?.['church.phone'] || t('phone')}</a>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail className="h-4 w-4 shrink-0 text-bpb-yellow-dark dark:text-bpb-yellow" />
                                <a href={`mailto:${site?.['church.email'] || ''}`} className="transition hover:text-foreground dark:hover:text-white">{site?.['church.email'] || t('email')}</a>
                            </li>
                        </ul>
                    </div>

                    {/* Schedule */}
                    <div>
                        <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.18em] text-bpb-yellow-dark dark:text-bpb-yellow">
                            {t('schedule.title')}
                        </h3>
                        <ul className="space-y-3 text-sm text-foreground/70 dark:text-white/70">
                            <li>{site?.['schedule.sunday'] || t('schedule.sunday')}</li>
                            <li>{site?.['schedule.wednesday'] || t('schedule.wednesday')}</li>
                            <li>{site?.['schedule.friday'] || t('schedule.friday')}</li>
                        </ul>
                        <div className="mt-6 md:hidden">
                            <LanguageSwitcher />
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-foreground/10 dark:border-white/10 pt-6 text-xs text-foreground/50 dark:text-white/50 sm:flex-row">
                    <p>© {new Date().getFullYear()} BPB · {t('rights')}.</p>
                    <p className="font-display italic">“{t('home') === 'Home' ? 'You will be a blessing' : 'Serás bendición'}”</p>
                </div>
            </div>
        </footer>
    );
}
