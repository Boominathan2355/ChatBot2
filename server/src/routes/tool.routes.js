import { Router } from 'express';
import { executeTool, rejectTool, getPendingTools } from '../controllers/tool.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/execute', executeTool);
router.post('/reject', rejectTool);
router.get('/pending', getPendingTools);

export default router;
