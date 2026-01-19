import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import axios from 'axios';

/**
 * Provider-agnostic embedding service
 * Supports: OpenAI, Gemini, Ollama
 */
class EmbeddingService {
    constructor(provider, config = {}) {
        this.provider = provider;
        this.config = config;
        this.client = this.initClient();
    }

    initClient() {
        switch (this.provider) {
            case 'openai':
                return new OpenAI({ apiKey: this.config.apiKey });
            case 'gemini':
                return new GoogleGenerativeAI(this.config.apiKey);
            case 'ollama':
                return axios.create({ baseURL: this.config.baseURL || 'http://localhost:11434' });
            default:
                throw new Error(`Unsupported embedding provider: ${this.provider}`);
        }
    }

    /**
     * Generate embeddings for text chunks
     */
    async embed(texts) {
        switch (this.provider) {
            case 'openai':
                return this.embedWithOpenAI(texts);
            case 'gemini':
                return this.embedWithGemini(texts);
            case 'ollama':
                return this.embedWithOllama(texts);
            default:
                throw new Error(`Unsupported embedding provider: ${this.provider}`);
        }
    }

    async embedWithOpenAI(texts) {
        const model = this.config.model || 'text-embedding-3-small';
        const response = await this.client.embeddings.create({
            model,
            input: texts,
        });
        return response.data.map(item => item.embedding);
    }

    async embedWithGemini(texts) {
        const model = this.client.getGenerativeModel({
            model: this.config.model || 'text-embedding-004'
        });

        const embeddings = [];
        for (const text of texts) {
            const result = await model.embedContent(text);
            embeddings.push(result.embedding.values);
        }
        return embeddings;
    }

    async embedWithOllama(texts) {
        const model = this.config.model || 'mxbai-embed-large';
        const embeddings = [];

        for (const text of texts) {
            const response = await this.client.post('/api/embeddings', {
                model,
                prompt: text,
            });
            embeddings.push(response.data.embedding);
        }
        return embeddings;
    }

    /**
     * Get embedding dimensions for the configured model
     */
    getDimensions() {
        const dimensionMap = {
            'text-embedding-3-small': 1536,
            'text-embedding-3-large': 3072,
            'text-embedding-ada-002': 1536,
            'text-embedding-004': 768,
            'mxbai-embed-large': 1024,
        };
        return dimensionMap[this.config.model] || 1536;
    }
}

export default EmbeddingService;
