import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import config from './config/index.js';
import { connectDB, disconnectDB } from './config/db.js';
import routes from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';
import jobWorker from './workers/jobWorker.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(
    cors({
        origin: config.cors.clientUrl,
        credentials: true,
    })
);

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        success: false,
        message: 'Too many requests, please try again later.',
    },
});
app.use('/api', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
if (config.env === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// API Routes
app.use('/api', routes);

// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: 'Resource not found',
    });
});

// Error handler
app.use(errorHandler);

// Start server
// Start server
import { createServer } from 'http';
import socketService from './services/socketService.js';

const startServer = async () => {
    try {
        await connectDB();

        // Start background job worker
        jobWorker.start();

        const httpServer = createServer(app);

        // Initialize Socket.io
        socketService.init(httpServer);

        const server = httpServer.listen(config.port, () => {
            console.log(`Server running in ${config.env} mode on port ${config.port}`);
        });

        // Graceful shutdown
        const shutdown = async signal => {
            console.log(`\n${signal} received. Shutting down gracefully...`);
            jobWorker.stop();
            server.close(async () => {
                await disconnectDB();
                console.log('Server closed');
                process.exit(0);
            });
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
