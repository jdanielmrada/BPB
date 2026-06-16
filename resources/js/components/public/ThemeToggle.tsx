import { Sun, Moon } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { NavTheme } from '@/hooks/use-nav-theme';

export function ThemeToggle({ scrolled = true, theme }: { scrolled?: boolean; theme?: NavTheme }) {
    const { appearance, updateAppearance } = useAppearance();

    const toggleTheme = () => {
        updateAppearance(appearance === 'dark' ? 'light' : 'dark');
    };

    const effectiveTheme: NavTheme = theme ?? 'light';

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className={cn(
                "h-10 w-10 rounded-full border transition-colors duration-300",
                effectiveTheme === 'dark'
                    ? "border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white data-[state=open]:bg-white/20"
                    : "border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] text-[var(--navbar-text)] hover:bg-[var(--navbar-active-bg)]/80 hover:text-[var(--navbar-text-active)] data-[state=open]:bg-[var(--navbar-active-bg)]"
            )}
            aria-label={appearance === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
            {appearance === 'dark' ? (
                <Sun className="h-4 w-4 text-bpb-yellow" />
            ) : (
                <Moon className="h-4 w-4" />
            )}
        </Button>
    );
}
