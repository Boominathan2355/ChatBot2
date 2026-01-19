import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';

class SocketService {
    constructor() {
        this.io = null;
    }

    init(httpServer) {
        this.io = new Server(httpServer, {
            cors: {
                origin: config.cors.clientUrl,
                methods: ['GET', 'POST'],
                credentials: true
            }
        });

        this.io.use((socket, next) => {
            const token = socket.handshake.auth.token;
            if (!token) {
                return next(new Error('Authentication error'));
            }
            try {
                const decoded = jwt.verify(token, config.jwt.accessSecret);
                socket.user = decoded;
                next();
            } catch (err) {
                next(new Error('Authentication error'));
            }
        });

        this.io.on('connection', (socket) => {
            console.log(`Socket connected: ${socket.id} (User: ${socket.user.id})`);

            socket.on('join_chat', (chatId) => {
                socket.join(`chat_${chatId}`);
                console.log(`User ${socket.user.id} joined chat_${chatId}`);
            });

            socket.on('leave_chat', (chatId) => {
                socket.leave(`chat_${chatId}`);
            });

            socket.on('typing_start', (chatId) => {
                socket.to(`chat_${chatId}`).emit('user_typing', {
                    chatId,
                    userId: socket.user.id,
                    isTyping: true
                });
            });

            socket.on('typing_stop', (chatId) => {
                socket.to(`chat_${chatId}`).emit('user_typing', {
                    chatId,
                    userId: socket.user.id,
                    isTyping: false
                });
            });

            socket.on('disconnect', () => {
                console.log(`Socket disconnected: ${socket.id}`);
            });
        });

        return this.io;
    }

    // Method to emit events from controllers
    emitToChat(chatId, event, data) {
        if (this.io) {
            this.io.to(`chat_${chatId}`).emit(event, data);
        }
    }

    emitToUser(userId, event, data) {
        // This requires tracking socketId <-> userId mapping if needed
        // For now, simpler implementation:
        // You generally emit to a room that the user joins, e.g., `user_${userId}`
    }
}

export const socketService = new SocketService();
export default socketService;
