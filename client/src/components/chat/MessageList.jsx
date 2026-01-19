import { Virtuoso } from 'react-virtuoso';
import { useSelector } from 'react-redux';
import MessageItem from './MessageItem';
import { useEffect, useRef } from 'react';
import ChatStarter from './ChatStarter';
import './MessageList.css';

export default function MessageList({ messages, isTyping }) {
    const { activeSessionId, typingUsers } = useSelector((state) => state.chat);
    const virtuosoRef = useRef(null);

    // Auto-scroll to bottom on new message
    useEffect(() => {
        if (virtuosoRef.current) {
            virtuosoRef.current.scrollToIndex({
                index: messages.length,
                align: 'end',
                behavior: 'smooth'
            });
        }
    }, [messages.length, isTyping]);

    if (messages.length === 0) {
        return <ChatStarter />;
    }

    return (
        <Virtuoso
            ref={virtuosoRef}
            style={{ height: '100%' }}
            data={messages}
            itemContent={(index, message) => (
                <MessageItem key={message.id} message={message} />
            )}
            followOutput={true}
            components={{
                Footer: () => {
                    if (!typingUsers || !activeSessionId) return <div style={{ height: '2rem' }} />;

                    const roomTyping = typingUsers[activeSessionId] || {};
                    const otherTyping = Object.keys(roomTyping).filter(uid => uid !== 'curr'); // Assume 'curr' is current user

                    return (
                        <div className="list-footer">
                            {otherTyping.length > 0 && (
                                <div className="typing-indicator-socket">
                                    {otherTyping.length === 1 ? 'Someone is typing...' : 'Several people are typing...'}
                                </div>
                            )}
                            {isTyping && (
                                <div className="typing-indicator-internal">
                                    Thinking...
                                </div>
                            )}
                        </div>
                    );
                }
            }}
        />
    );
}
