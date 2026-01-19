import { Router } from 'express';
import { getDBStatus } from '../config/db.js';

const router = Router();

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/', (_req, res) => {
    res.status(200).json({
        success: true,
        status: 'ok',
        db: getDBStatus(),
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

export default router;
