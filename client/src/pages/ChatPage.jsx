import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ChatLayout from '../components/chat/ChatLayout';
import { addMessage } from '../store/slices/chatSlice';

export default function ChatPage() {
    const dispatch = useDispatch();
    const { messages, isTyping } = useSelector((state) => state.chat);

    // Temporary: Load some dummy messages for testing if empty
    const initialized = useRef(false);

    // Temporary: Load some dummy messages for testing if empty
    useEffect(() => {
        if (!initialized.current && messages.length === 0) {
            initialized.current = true;
            dispatch(addMessage({
                id: '1',
                role: 'assistant',
                content: 'Hello! I am Nexus. How can I assist you today?'
            }));
        }
    }, [dispatch, messages.length]);

    return (
        <ChatLayout
            messages={messages}
            isTyping={isTyping}
        />
    );
}
