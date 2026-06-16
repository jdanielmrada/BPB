import { Sun, Moon } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
    const { appearance, updateAppearance } = useAppearance();

    const toggleTheme = () => {
        updateAppearance(appearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-10 w-10 rounded-full border border-[var(--navbar-border)] bg-[var(--navbar-active-bg)] text-[var(--navbar-text)] hover:bg-[var(--navbar-active-bg)]/80 hover:text-[var(--navbar-text-active)]"
            aria-label={appearance === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
            {appearance === 'dark' ? (
                <Sun className="h-4 w-4 text-bpb-yellow" />
            ) : (
                <Moon className="h-4 w-4 text-bpb-green-dark" />
            )}
        </Button>
    );
}
