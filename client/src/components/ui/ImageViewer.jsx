import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import './ImageViewer.css';

export default function ImageViewer({ src, alt, onClose }) {
    const [scale, setScale] = useState(1);

    // Lock body scroll
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleZoomIn = (e) => {
        e.stopPropagation();
        setScale(s => Math.min(s + 0.5, 3));
    };

    const handleZoomOut = (e) => {
        e.stopPropagation();
        setScale(s => Math.max(s - 0.5, 1));
    };

    return (
        <div className="image-viewer-backdrop" onClick={onClose}>
            <div className="image-viewer-toolbar" onClick={e => e.stopPropagation()}>
                <button className="viewer-btn" onClick={handleZoomOut} disabled={scale <= 1}>
                    <ZoomOut size={20} />
                </button>
                <button className="viewer-btn" onClick={handleZoomIn} disabled={scale >= 3}>
                    <ZoomIn size={20} />
                </button>
                <button className="viewer-btn close-btn" onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <div
                className="image-viewer-content"
                style={{ transform: `scale(${scale})` }}
                onClick={e => e.stopPropagation()}
            >
                <img src={src} alt={alt} />
            </div>
        </div>
    );
}
