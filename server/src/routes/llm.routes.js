import { Router } from 'express';
import {
    getModels,
    chat,
    stream,
    updateSettings,
    validateProvider,
    uploadImage
} from '../controllers/llm.controller.js';
import { authenticate } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Configure Multer for Images
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/images';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});


router.use(authenticate);

// Public/Private mixed routes (auth middleware applied above)
router.get('/models', getModels);
router.post('/chat', chat);
router.post('/stream', stream);
router.post('/upload-image', upload.single('image'), uploadImage);
router.put('/settings', updateSettings);
router.post('/validate', validateProvider);

export default router;
