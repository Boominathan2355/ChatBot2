import { Router } from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import llmRoutes from './llm.routes.js';
import conversationRoutes from './conversation.routes.js';
import ragRoutes from './rag.routes.js';
import mcpRoutes from './mcp.routes.js';
import folderRoutes from './folder.routes.js';
import audioRoutes from './audio.routes.js';
import userRoutes from './user.routes.js';

import toolRoutes from './tool.routes.js';
import notificationRoutes from './notification.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/health', healthRoutes);
router.use('/llm', llmRoutes);
router.use('/conversations', conversationRoutes);
router.use('/rag', ragRoutes);
router.use('/mcp', mcpRoutes);
router.use('/folders', folderRoutes);
router.use('/audio', audioRoutes);
router.use('/user', userRoutes);
router.use('/tools', toolRoutes);
router.use('/notifications', notificationRoutes);

export default router;
