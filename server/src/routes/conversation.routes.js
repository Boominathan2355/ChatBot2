import { Router } from 'express';
import {
    createConversation,
    getConversations,
    getConversation,
    updateConversation,
    deleteConversation,
    joinGroup,
    leaveGroup,
    moderateMember,
} from '../controllers/conversation.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Protect all routes
router.use(authenticate);

router.post('/', createConversation);
router.get('/', getConversations);
router.get('/:id', getConversation);
router.put('/:id', updateConversation);
router.delete('/:id', deleteConversation);

// Membership routes
router.post('/join/:inviteCode', joinGroup);
router.post('/:id/leave', leaveGroup);
router.post('/:id/moderate', moderateMember);

export default router;
