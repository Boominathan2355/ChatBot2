import { Router } from 'express';
import {
    upload,
    uploadDocuments,
    getDocuments,
    getDocument,
    deleteDocument
} from '../controllers/rag.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All RAG routes require authentication
router.use(authenticate);

router.post('/upload', upload.array('files', 10), uploadDocuments);
router.get('/documents', getDocuments);
router.get('/documents/:id', getDocument);
router.delete('/documents/:id', deleteDocument);

export default router;
