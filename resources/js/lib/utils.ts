import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string, locale: 'es' | 'en', options?: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        ...options,
    }).format(new Date(date));
}

export function formatDateRange(start: string, end: string | null, locale: 'es' | 'en'): string {
    if (!end || start === end) {
        return formatDate(start, locale);
    }
    const startDate = new Date(start);
    const endDate = new Date(end);
    const sameMonth = startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear();
    if (sameMonth) {
        const month = new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', { month: 'long' }).format(startDate);
        return `${startDate.getDate()} - ${endDate.getDate()} ${month} ${startDate.getFullYear()}`;
    }
    return `${formatDate(start, locale)} - ${formatDate(end, locale)}`;
}

export function formatTime(date: string, locale: 'es' | 'en'): string {
    return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: locale === 'en',
    }).format(new Date(date));
}
