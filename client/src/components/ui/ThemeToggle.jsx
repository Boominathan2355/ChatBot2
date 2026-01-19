import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, Eye, Monitor } from 'lucide-react';
import clsx from 'clsx';
import './ThemeToggle.css';

const themes = [
    { id: 'light', icon: Sun, label: 'Light' },
    { id: 'dark', icon: Moon, label: 'Dark' },
    { id: 'soft-dark', icon: Eye, label: 'Soft Dark' },
];

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="theme-toggle glass">
            {themes.map(({ id, icon: Icon, label }) => ( // eslint-disable-line no-unused-vars


                <button
                    key={id}
                    onClick={() => toggleTheme(id)}
                    className={clsx(
                        'theme-btn',
                        theme === id && 'active'
                    )}
                    title={label}
                    aria-label={`Switch to ${label} theme`}
                >
                    <Icon size={18} />
                </button>
            ))}
        </div>
    );
}
