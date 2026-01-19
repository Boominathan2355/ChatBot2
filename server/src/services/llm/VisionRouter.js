import textExtractor from '../rag/TextExtractor.js';
import path from 'path';

class VisionRouter {
    constructor() {
        // Models known to support vision natively
        this.visionCapableModels = [
            'gpt-4o',
            'gpt-4-turbo',
            'gpt-4-vision-preview',
            'claude-3-opus',
            'claude-3-sonnet',
            'claude-3-haiku',
            'gemini-pro-vision',
            // Local vision models often have 'llava' or 'vision' in name
            'llava',
            'bakllava'
        ];
    }

    /**
     * Check if a model supports vision
     * @param {string} modelName 
     * @returns {boolean}
     */
    supportsVision(modelName) {
        if (!modelName) return false;
        return this.visionCapableModels.some(m => modelName.toLowerCase().includes(m)) ||
            modelName.toLowerCase().includes('vision');
    }

    /**
     * Process a message with images for the LLM
     * @param {string} text - User text
     * @param {string[]} images - Array of image paths
     * @param {string} model - Selected model
     * @returns {Promise<object>} - Formatted content payload or enriched text
     */
    async process(text, images, model) {
        if (!images || images.length === 0) {
            return { type: 'text', content: text };
        }

        // Path A: Vision Capable
        if (this.supportsVision(model)) {
            // Format for OpenAI/Ollama Multimodal
            // Usually valid for OpenAI. Ollama might want raw array separately depending on lib version.
            // Keeping typical OpenAI format here:
            const content = [
                { type: 'text', text: text }
            ];

            // Convert local paths to whatever the provider needs. 
            // For OpenAI API, base64 or public URL is needed.
            // For Ollama, base64 is often needed.
            // Assumption: Controller handles base64 conversion or we do it here.
            // Let's do a simple placeholder check. In a real app we'd convert file -> base64 here.

            // For this implementation, let's signal the controller to attach images.
            return {
                type: 'vision',
                content,
                images // Pass images back so controller can attach them to API call
            };
        }

        // Path B: OCR Fallback
        console.log(`[VisionRouter] Model ${model} does not support vision. Falling back to OCR.`);

        let ocrText = '';
        for (const imgPath of images) {
            try {
                // TextExtractor uses Tesseract for images
                const extracted = await textExtractor.extract(imgPath);
                ocrText += `\n[Image Content]:\n${extracted}\n`;
            } catch (error) {
                console.error(`[VisionRouter] OCR failed for ${imgPath}:`, error);
                ocrText += `\n[Image Content]: (OCR Failed)\n`;
            }
        }

        return {
            type: 'text_enriched',
            content: `${text}\n\n--- Attached Images Analysis (OCR) ---${ocrText}`
        };
    }
}

export default new VisionRouter();
