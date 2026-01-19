import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
import { createWorker } from 'tesseract.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Extracts text from various file types
 */
class TextExtractor {
    /**
     * Detect file type and extract text accordingly
     */
    static async extract(filePath, mimeType) {
        if (mimeType === 'application/pdf') {
            return this.extractFromPDF(filePath);
        }

        if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            return this.extractFromDOCX(filePath);
        }

        if (mimeType.startsWith('image/')) {
            return this.extractFromImage(filePath);
        }

        if (mimeType.startsWith('text/') || this.isCodeFile(filePath)) {
            return this.extractFromText(filePath);
        }

        throw new Error(`Unsupported file type: ${mimeType}`);
    }

    /**
     * Extract text from PDF
     */
    static async extractFromPDF(filePath) {
        const dataBuffer = await fs.readFile(filePath);
        const data = await pdfParse(dataBuffer);
        return {
            text: data.text,
            metadata: {
                pageCount: data.numpages,
                extractedWith: 'pdf-parse',
            },
        };
    }

    /**
     * Extract text from DOCX
     */
    static async extractFromDOCX(filePath) {
        const dataBuffer = await fs.readFile(filePath);
        const result = await mammoth.extractRawText({ buffer: dataBuffer });
        return {
            text: result.value,
            metadata: {
                extractedWith: 'mammoth',
            },
        };
    }

    /**
     * Extract text from images using OCR (Tesseract)
     */
    static async extractFromImage(filePath) {
        const worker = await createWorker('eng');
        try {
            const { data } = await worker.recognize(filePath);
            return {
                text: data.text,
                metadata: {
                    confidence: data.confidence,
                    extractedWith: 'tesseract.js',
                },
            };
        } finally {
            await worker.terminate();
        }
    }

    /**
     * Extract text from plain text files
     */
    static async extractFromText(filePath) {
        const text = await fs.readFile(filePath, 'utf-8');
        return {
            text,
            metadata: {
                extractedWith: 'native',
            },
        };
    }

    /**
     * Check if file is a code file
     */
    static isCodeFile(filePath) {
        const codeExtensions = [
            '.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.c', '.cpp', '.h',
            '.cs', '.go', '.rb', '.php', '.swift', '.kt', '.rs', '.scala',
            '.md', '.json', '.yaml', '.yml', '.xml', '.html', '.css', '.scss',
        ];
        const ext = path.extname(filePath).toLowerCase();
        return codeExtensions.includes(ext);
    }
}

export default TextExtractor;
