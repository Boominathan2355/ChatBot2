import { Router } from 'express';
import { addServer, listServers, listTools, removeServer } from '../controllers/mcp.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/servers', addServer);
router.get('/servers', listServers);
router.delete('/servers/:id', removeServer);
router.get('/tools', listTools);

export default router;
