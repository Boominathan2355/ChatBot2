import { MessageSquare, Upload, Globe, SquareTerminal } from 'lucide-react';
import './ChatStarter.css';
import { useDispatch } from 'react-redux';
import { setSearchQuery } from '../../store/slices/chatSlice';

export default function ChatStarter() {
    const dispatch = useDispatch();

    const actions = [
        {
            icon: <MessageSquare size={24} />,
            label: "Ask a question",
            desc: "Start a new conversation",
            action: () => document.querySelector('textarea')?.focus()
        },
        {
            icon: <Upload size={24} />,
            label: "Upload a file",
            desc: "Analyze docs or images",
            action: () => document.getElementById('file-upload-input')?.click() // Assuming ID exists or will exist
        },
        {
            icon: <Globe size={24} />,
            label: "Search the Web",
            desc: "Find real-time information",
            action: () => { } // Toggle web search (future)
        },
        {
            icon: <SquareTerminal size={24} />,
            label: "Start Project",
            desc: "Create a new workspace",
            action: () => { } // Future project logic
        }
    ];

    return (
        <div className="chat-starter-container">
            <div className="chat-starter-content">
                <div className="starter-header">
                    <h1>How can I help you today?</h1>
                    <p>I'm ready to assist with code, research, or analysis.</p>
                </div>

                <div className="starter-actions">
                    {actions.map((item, index) => (
                        <button key={index} className="starter-card glass-panel" onClick={item.action}>
                            <div className="card-icon">{item.icon}</div>
                            <div className="card-text">
                                <span className="card-label">{item.label}</span>
                                <span className="card-desc">{item.desc}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
