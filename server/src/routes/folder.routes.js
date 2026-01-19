import { Router } from 'express';
import {
    createFolder,
    getFolders,
    updateFolder,
    deleteFolder,
    reorderFolders,
} from '../controllers/folder.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/', createFolder);
router.get('/', getFolders);
router.put('/reorder', reorderFolders);
router.put('/:id', updateFolder);
router.delete('/:id', deleteFolder);

export default router;
