import ChatControls from './ChatControls';
import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage } from '../../store/slices/chatSlice';
import { uploadFile, clearAttachments } from '../../store/slices/fileSlice';
import AttachmentPreview from './AttachmentPreview';
import useAudioRecorder from '../../hooks/useAudioRecorder';
import { Send, Square, Paperclip, Mic, X, Check, Globe, Brain } from 'lucide-react';
import clsx from 'clsx';
import './MessageInput.css';

export default function MessageInput() {
    const dispatch = useDispatch();
    const { status, activeSessionId } = useSelector((state) => state.chat);
    const { attachments, uploads } = useSelector((state) => state.file);
    const { tools } = useSelector((state) => state.tools);
    const { currentModel, availableModels, config } = useSelector((state) => state.model);

    // Status derivatives
    const activeModel = availableModels.find(m => m.id === currentModel);
    const webEnabled = tools.find(t => t.id === 'web_search')?.enabled;
    const thinkingEnabled = activeModel?.capabilities?.thinking && config.thinking;

    const {
        isRecording, duration, audioBlob,
        startRecording, stopRecording, resetRecording
    } = useAudioRecorder();

    const [content, setContent] = useState('');
    const textareaRef = useRef(null);
    const fileInputRef = useRef(null);

    const isStreaming = status === 'loading';
    const hasAttachments = attachments.length > 0 || audioBlob;

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }

        // Typing indicator logic
        if (content && !isStreaming) {
            dispatch({ type: 'socket/startTyping', payload: activeSessionId });

            const timeout = setTimeout(() => {
                dispatch({ type: 'socket/stopTyping', payload: activeSessionId });
            }, 2000);

            return () => clearTimeout(timeout);
        } else {
            dispatch({ type: 'socket/stopTyping', payload: activeSessionId });
        }
    }, [content, dispatch, activeSessionId, isStreaming]);

    // Handle audio blob completion
    useEffect(() => {
        if (audioBlob) {
            const file = new File([audioBlob], `voice-note-${Date.now()}.webm`, { type: 'audio/webm' });
            dispatch(uploadFile(file));
            resetRecording();
        }
    }, [audioBlob, dispatch, resetRecording]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = () => {
        if ((!content.trim() && !hasAttachments) || isStreaming) return;

        dispatch(sendMessage({ content, attachments }));
        setContent('');
        dispatch(clearAttachments());
    };

    const handleFileSelect = (e) => {
        if (e.target.files) {
            Array.from(e.target.files).forEach(file => dispatch(uploadFile(file)));
            e.target.value = '';
        }
    };

    const handlePaste = (e) => {
        if (e.clipboardData && e.clipboardData.files.length > 0) {
            e.preventDefault();
            Array.from(e.clipboardData.files).forEach(file => dispatch(uploadFile(file)));
        }
    };

    const formatTime = (sec) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    // ... (existing imports)

    return (
        <div className="message-input-container glass-panel">

            <AttachmentPreview attachments={attachments} uploads={uploads} />

            {/* Recording Overlay */}
            {isRecording && (
                <div className="recording-overlay glass">
                    <div className="recording-status">
                        <span className="recording-dot"></span>
                        <span>Recording... {formatTime(duration)}</span>
                    </div>
                    <div className="recording-actions">
                        <button className="action-btn cancel-btn" onClick={() => { stopRecording(); resetRecording(); }}>
                            <X size={20} />
                        </button>
                        <button className="action-btn confirm-btn" onClick={stopRecording}>
                            <Check size={20} />
                        </button>
                    </div>
                </div>
            )}

            <div className={clsx("input-row", isRecording && "hidden")}>
                <div className="input-toolbar">
                    <button
                        className="tool-btn"
                        title="Attach file"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Paperclip size={20} />
                    </button>
                    <button
                        className="tool-btn"
                        title="Voice Note"
                        onClick={startRecording}
                    >
                        <Mic size={20} />
                    </button>
                    <input
                        type="file"
                        multiple
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleFileSelect}
                    />
                </div>

                <div className="input-wrapper relative w-full">
                    <textarea
                        ref={textareaRef}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onPaste={handlePaste}
                        placeholder={content ? "" : "Message (Enter to send, Shift+Enter for new line)"}
                        className="input-textarea"
                        rows={1}
                        disabled={isStreaming}
                    />

                    {/* Status Chips Overlay (Bottom Left) */}
                    <div className="status-chips">
                        <div className="chip model-chip">
                            {activeModel?.name || activeModel?.id}
                        </div>
                        {webEnabled && (
                            <div className="chip tool-chip" title="Web Search Active">
                                <Globe size={12} /> Web
                            </div>
                        )}
                        {thinkingEnabled && (
                            <div className="chip tool-chip" title="Reasoning Active">
                                <Brain size={12} /> Think
                            </div>
                        )}
                        <span className="command-hint">/ for commands</span>
                    </div>
                </div>

                <div className="input-actions">
                    {isStreaming ? (
                        <button className="action-btn stop-btn" title="Stop generating">
                            <Square size={16} fill="currentColor" />
                        </button>
                    ) : (
                        <button
                            className={clsx("action-btn send-btn", (!content.trim() && !hasAttachments) && "disabled")}
                            onClick={handleSend}
                            disabled={!content.trim() && !hasAttachments}
                        >
                            <Send size={18} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
