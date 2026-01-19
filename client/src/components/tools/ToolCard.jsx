import { Globe, Github, HardDrive, Calculator, ShieldAlert } from 'lucide-react';
import Switch from '../ui/Switch';
import { useDispatch } from 'react-redux';
import { toggleTool } from '../../store/slices/toolSlice';
import clsx from 'clsx';
import './ToolCard.css';

const ICON_MAP = {
    Globe,
    Github,
    HardDrive,
    Calculator
};

export default function ToolCard({ tool }) {
    const dispatch = useDispatch();
    const Icon = ICON_MAP[tool.icon] || Globe;

    return (
        <div className={clsx("tool-card glass-panel", !tool.enabled && "disabled")}>
            <div className="tool-header">
                <div className={clsx("tool-icon-wrapper", tool.id)}>
                    <Icon size={24} />
                </div>
                <div className="tool-controls">
                    <Switch
                        checked={tool.enabled}
                        onCheckedChange={() => dispatch(toggleTool(tool.id))}
                        aria-label={`Toggle ${tool.name}`}
                    />
                </div>
            </div>

            <div className="tool-body">
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
            </div>

            {tool.sensitive && (
                <div className="tool-footer">
                    <ShieldAlert size={14} className="sensitive-icon" />
                    <span>Sensitive Permission</span>
                </div>
            )}
        </div>
    );
}
