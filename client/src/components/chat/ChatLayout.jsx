import { useEffect } from 'react';
import ChatControls from './ChatControls';
import GroupHeader from './GroupHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import useFileDrag from '../../hooks/useFileDrag';
import { useDispatch, useSelector } from 'react-redux';
import { uploadFile } from '../../store/slices/fileSlice';
import { Upload } from 'lucide-react';
import './ChatLayout.css';

export default function ChatLayout({ messages, isTyping }) {
    const dispatch = useDispatch();
    const { isDragging } = useSelector((state) => state.file);
    const { activeGroup } = useSelector((state) => state.chat);
    const { dragListeners } = useFileDrag();

    const { activeSessionId } = useSelector((state) => state.chat);

    useEffect(() => {
        if (activeSessionId) {
            dispatch({ type: 'socket/joinRoom', payload: activeSessionId });
        }
        return () => {
            if (activeSessionId) {
                dispatch({ type: 'socket/leaveRoom', payload: activeSessionId });
            }
        };
    }, [activeSessionId, dispatch]);

    const handleDrop = (e) => {
        const files = dragListeners.onDrop(e);
        if (files) {
            files.forEach(file => dispatch(uploadFile(file)));
        }
    };

    return (
        <div
            className="chat-layout"
            onDragEnter={dragListeners.onDragEnter}
            onDragLeave={dragListeners.onDragLeave}
            onDragOver={dragListeners.onDragOver}
            onDrop={handleDrop}
        >
            {isDragging && (
                <div className="drop-overlay glass">
                    <div className="drop-content">
                        <Upload size={48} className="drop-icon" />
                        <h3>Drop files to upload</h3>
                    </div>
                </div>
            )}

            {/* Top Fixed Control Bar */}
            {activeGroup ? <GroupHeader /> : <ChatControls />}

            <div className="chat-viewport">
                <MessageList messages={messages} isTyping={isTyping} />
            </div>

            <div className="chat-input-area">
                <MessageInput />
            </div>
        </div>
    );
}
