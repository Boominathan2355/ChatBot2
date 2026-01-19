import { X, FileText, Image as ImageIcon } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { removeAttachment } from '../../store/slices/fileSlice';
import './AttachmentPreview.css';

export default function AttachmentPreview({ attachments, uploads }) {
    const dispatch = useDispatch();

    // Combine uploads (in progress) and attachments (done)
    const activeUploads = Object.values(uploads);
    const hasItems = attachments.length > 0 || activeUploads.length > 0;

    if (!hasItems) return null;

    return (
        <div className="attachment-list">
            {/* Completed Attachments */}
            {attachments.map((file) => (
                <div key={file.id} className="attachment-item glass-panel">
                    <div className="attachment-thumb">
                        {file.type.startsWith('image/') ? (
                            <img src={file.url} alt={file.name} />
                        ) : (
                            <FileText size={20} />
                        )}
                    </div>
                    <div className="attachment-info">
                        <span className="attachment-name">{file.name}</span>
                    </div>
                    <button
                        className="remove-btn"
                        onClick={() => dispatch(removeAttachment(file.id))}
                    >
                        <X size={14} />
                    </button>
                </div>
            ))}

            {/* In-Progress Uploads */}
            {activeUploads.map((upload) => (
                <div key={upload.id} className="attachment-item glass-panel uploading">
                    <div className="attachment-thumb">
                        <div className="spinner"></div>
                    </div>
                    <div className="attachment-info">
                        <span className="attachment-name">{upload.name}</span>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${upload.progress}%` }}
                            />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
