import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addNotification } from '../store/slices/notificationSlice';
import Switch from '../components/ui/Switch';
import { Send, Settings, User, Trash2 } from 'lucide-react';
import './StyleGuide.css';

export default function StyleGuide() {
    const dispatch = useDispatch();
    const [switchVal, setSwitchVal] = useState(false);

    const showToast = (type) => {
        dispatch(addNotification({
            message: `This is a ${type} toast notification.`,
            type
        }));
    };

    return (
        <div className="style-guide glass-panel">
            <header>
                <h1>UI Style Guide</h1>
                <p>Component library and theme verification.</p>
            </header>

            <section className="guide-section">
                <h2>Colors & Typography</h2>
                <div className="color-grid">
                    <div className="color-box bg-background">Background</div>
                    <div className="color-box bg-surface">Surface</div>
                    <div className="color-box bg-primary text-white">Primary</div>
                    <div className="color-box bg-muted">Muted</div>
                </div>
                <div className="typo-sample">
                    <h1>Heading 1</h1>
                    <h2>Heading 2</h2>
                    <h3>Heading 3</h3>
                    <p>Body text. Lorem ipsum dolor sit amet, consectetur adipiscing elit. It has <strong>bold text</strong> and <em>italics</em>.</p>
                    <small>Small text for captions.</small>
                </div>
            </section>

            <section className="guide-section">
                <h2>Buttons</h2>
                <div className="component-row">
                    <button className="action-btn send-btn" aria-label="Send" title="Send"><Send size={18} /></button>
                    <button className="action-btn cancel-btn" aria-label="Cancel" title="Cancel"><Trash2 size={18} /></button>
                    <button className="join-btn">Primary Button</button>
                    <button className="join-btn" disabled>Disabled</button>
                    <button className="header-icon-btn" aria-label="Settings" title="Settings"><Settings size={18} /></button>
                </div>
            </section>

            <section className="guide-section">
                <h2>Inputs & Controls</h2>
                <div className="component-row">
                    <input type="text" className="search-input" placeholder="Text Input" />
                    <Switch checked={switchVal} onCheckedChange={(val) => setSwitchVal(val)} />
                    <label>Toggle me</label>
                </div>
            </section>

            <section className="guide-section">
                <h2>Feedback (Toasts)</h2>
                <div className="component-row">
                    <button className="join-btn success" onClick={() => showToast('success')}>Success</button>
                    <button className="join-btn warning" onClick={() => showToast('warning')}>Warning</button>
                    <button className="join-btn error" onClick={() => showToast('error')}>Error</button>
                    <button className="join-btn" onClick={() => showToast('info')}>Info</button>
                </div>
            </section>

            <section className="guide-section">
                <h2>Glass Panel</h2>
                <div className="glass-panel p-4" style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    Content inside glass
                </div>
            </section>
        </div>
    );
}
