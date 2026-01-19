import clsx from 'clsx';
import './Switch.css';

export default function Switch({ checked, onCheckedChange, disabled }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => !disabled && onCheckedChange(!checked)}
            className={clsx('switch-root', checked ? 'checked' : 'unchecked')}
        >
            <span className="switch-thumb" />
        </button>
    );
}
