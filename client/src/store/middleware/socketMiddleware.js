import { io } from 'socket.io-client';
import { addMessage, updateTypingStatus } from '../slices/chatSlice';

let socket = null;

export const socketMiddleware = (store) => (next) => (action) => {
    switch (action.type) {
        case 'socket/connect': {
            if (socket?.connected) return next(action);

            const { auth } = store.getState();
            if (!auth.token) return next(action);

            socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
                auth: { token: auth.token },
                withCredentials: true
            });

            socket.on('connect', () => {
                console.log('Socket Connected');
            });

            socket.on('message_received', (data) => {
                store.dispatch(addMessage(data));
            });

            socket.on('user_typing', (data) => {
                store.dispatch(updateTypingStatus(data));
            });

            break;
        }

        case 'socket/disconnect':
            if (socket) {
                socket.disconnect();
                socket = null;
            }
            break;

        case 'socket/joinRoom':
            socket?.emit('join_chat', action.payload);
            break;

        case 'socket/leaveRoom':
            socket?.emit('leave_chat', action.payload);
            break;

        case 'socket/startTyping':
            socket?.emit('typing_start', action.payload);
            break;

        case 'socket/stopTyping':
            socket?.emit('typing_stop', action.payload);
            break;

        default:
            return next(action);
    }

    return next(action);
};
