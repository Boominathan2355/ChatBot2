import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import Document from '../models/Document.model.js';
import Job from '../models/Job.model.js';

// Configure multer storage
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const uploadDir = path.join(process.cwd(), 'uploads', req.user._id.toString());
        await fs.mkdir(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueId = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, uniqueId + ext);
    },
});

export const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
});

/**
 * @route   POST /api/rag/upload
 * @desc    Upload documents for ingestion
 * @access  Private
 */
export const uploadDocuments = async (req, res, next) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded',
            });
        }

        const { embeddingProvider, embeddingModel } = req.body;
        const documents = [];

        for (const file of req.files) {
            // Create document record
            const document = await Document.create({
                userId: req.user._id,
                originalName: file.originalname,
                storagePath: file.path,
                mimeType: file.mimetype,
                fileSize: file.size,
                embeddingProvider: embeddingProvider || 'openai',
                embeddingModel: embeddingModel || 'text-embedding-3-small',
            });

            // Queue for processing
            await Job.create({
                name: 'document:ingest',
                data: {
                    documentId: document._id,
                    userId: req.user._id,
                },
            });

            documents.push(document);
        }

        res.status(201).json({
            success: true,
            message: `${documents.length} file(s) queued for processing`,
            data: documents,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/rag/documents
 * @desc    List user documents
 * @access  Private
 */
export const getDocuments = async (req, res, next) => {
    try {
        const documents = await Document.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .select('-storagePath');

        res.status(200).json({
            success: true,
            data: documents,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/rag/documents/:id
 * @desc    Get document details with chunk count
 * @access  Private
 */
export const getDocument = async (req, res, next) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found',
            });
        }

        res.status(200).json({
            success: true,
            data: document,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   DELETE /api/rag/documents/:id
 * @desc    Delete document and its chunks
 * @access  Private
 */
export const deleteDocument = async (req, res, next) => {
    try {
        const document = await Document.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found',
            });
        }

        // Delete file from disk
        try {
            await fs.unlink(document.storagePath);
        } catch (err) {
            console.warn('Failed to delete file:', err.message);
        }

        // Delete chunks
        const Chunk = (await import('../models/Chunk.model.js')).default;
        await Chunk.deleteMany({ documentId: document._id });

        res.status(200).json({
            success: true,
            message: 'Document deleted',
        });
    } catch (error) {
        next(error);
    }
};
