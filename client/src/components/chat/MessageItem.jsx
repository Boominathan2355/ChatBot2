import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { User, Bot } from 'lucide-react';
import ImageViewer from '../ui/ImageViewer';
import clsx from 'clsx';
import './MessageItem.css';
import 'highlight.js/styles/github-dark.css';

export default function MessageItem({ message }) {
    const isUser = message.role === 'user';
    const [viewerSrc, setViewerSrc] = useState(null);

    // Extract thinking block manually for now 
    const thinkMatch = message.content.match(/<think>([\s\S]*?)<\/think>/);
    const thinkingContent = thinkMatch ? thinkMatch[1] : null;
    const cleanContent = message.content.replace(/<think>[\s\S]*?<\/think>/, '').trim();

    return (
        <div className={clsx("message-item", isUser ? "message-user" : "message-bot")}>
            <div className="message-avatar">
                {isUser ? <User size={20} /> : <Bot size={20} />}
            </div>

            <div className="message-content-wrapper">
                <div className="message-bubble glass-panel">
                    {/* Media Attachments */}
                    {message.attachments && message.attachments.length > 0 && (
                        <div className="message-media-grid">
                            {message.attachments.map((att) => (
                                <div key={att.id} className="media-item">
                                    {att.type.startsWith('image/') ? (
                                        <img
                                            src={att.url}
                                            alt={att.name}
                                            onClick={() => setViewerSrc(att.url)}
                                            className="media-img"
                                        />
                                    ) : att.type.startsWith('audio/') ? (
                                        <audio controls src={att.url} className="media-audio" />
                                    ) : (
                                        <div className="media-file">[{att.name}]</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Thinking Block */}
                    {thinkingContent && (
                        <details className="thinking-block">
                            <summary>
                                <span className="think-label">Reasoning Process</span>
                            </summary>
                            <div className="thinking-content">
                                {thinkingContent}
                            </div>
                        </details>
                    )}

                    {/* Main Content */}
                    {cleanContent && (
                        <div className="markdown-body">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeHighlight]}
                            >
                                {cleanContent}
                            </ReactMarkdown>
                        </div>
                    )}
                </div>
            </div>

            {/* Image Viewer Portal */}
            {viewerSrc && (
                <ImageViewer
                    src={viewerSrc}
                    alt="Attachment"
                    onClose={() => setViewerSrc(null)}
                />
            )}
        </div>
    );
}
