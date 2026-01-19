import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import './Toast.css';

const ICONS = {
    success: CheckCircle,
    warning: AlertTriangle,
    error: AlertCircle,
    info: Info
};

export default function Toast({ id, message, type, duration, onDismiss }) {
    const [exiting, setExiting] = useState(false);
    const Icon = ICONS[type] || Info;

    // Auto-dismiss
    useEffect(() => {
        if (duration) {
            const timer = setTimeout(() => handleDismiss(), duration);
            return () => clearTimeout(timer);
        }
    }, [duration]);

    const handleDismiss = () => {
        setExiting(true);
        setTimeout(() => {
            onDismiss(id);
        }, 300); // Wait for animation
    };

    return (
        <div
            className={clsx("toast glass-panel", type, exiting && "exiting")}
            role="alert"
        >
            <div className="toast-icon">
                <Icon size={20} />
            </div>
            <div className="toast-content">{message}</div>
            <button className="toast-close" onClick={handleDismiss} aria-label="Dismiss">
                <X size={16} />
            </button>
        </div>
    );
}
