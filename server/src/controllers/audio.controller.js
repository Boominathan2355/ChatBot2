import audioService from '../services/audio/AudioService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * @route   POST /api/audio/transcribe
 * @desc    Upload audio file and get transcription
 * @access  Private
 */
export const transcribeAudio = async (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No audio file uploaded' });
    }

    try {
        const text = await audioService.transcribe(req.file.path);

        // Optionally delete file after transcription if not saving it as a message yet?
        // For now, we assume the frontend might want to keep it or upload it separately for the message.
        // If this endpoint is just "get text", we might want to cleanup. 
        // BUT, if this is "send audio message", we should probably save it.
        // Let's assume this is a utility endpoint for "dictation mode" essentially.

        // Cleanup temp upload
        // fs.unlinkSync(req.file.path); 

        res.status(200).json({ success: true, text, filePath: req.file.path });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/audio/synthesize
 * @desc    Convert text to speech
 * @access  Private
 */
export const synthesizeAudio = async (req, res, next) => {
    try {
        const { text, voice } = req.body;

        if (!text) {
            return res.status(400).json({ success: false, message: 'Text is required' });
        }

        const audioBuffer = await audioService.synthesize(text, voice);

        res.set({
            'Content-Type': 'audio/mpeg',
            'Content-Length': audioBuffer.length,
        });

        res.send(audioBuffer);
    } catch (error) {
        next(error);
    }
};
