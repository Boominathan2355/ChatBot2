import fs from 'fs';
import OpenAI from 'openai';
import path from 'path';

class AudioService {
    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }

    /**
     * Transcribe audio file to text using Whisper
     * @param {string} filePath - Absolute path to audio file
     * @returns {Promise<string>} - Transcribed text
     */
    async transcribe(filePath) {
        try {
            const transcription = await this.openai.audio.transcriptions.create({
                file: fs.createReadStream(filePath),
                model: 'whisper-1',
            });

            return transcription.text;
        } catch (error) {
            console.error('[AudioService] Transcription failed:', error);
            throw error;
        }
    }

    /**
     * Synthesize text to speech
     * @param {string} text - Text to speak
     * @param {string} voice - Voice ID (alloy, echo, fable, onyx, nova, shimmer)
     * @returns {Promise<Buffer>} - Audio buffer
     */
    async synthesize(text, voice = 'alloy') {
        try {
            const mp3 = await this.openai.audio.speech.create({
                model: 'tts-1',
                voice,
                input: text,
            });

            const buffer = Buffer.from(await mp3.arrayBuffer());
            return buffer;
        } catch (error) {
            console.error('[AudioService] Synthesis failed:', error);
            throw error;
        }
    }
}

export default new AudioService();
