import axios from 'axios';
import LLMProvider from '../LLMProvider.js';

import { parseOllamaCapabilities } from '../../../utils/ollamaParser.js';

class OllamaAdapter extends LLMProvider {
    constructor(config) {
        super(config);
        this.baseURL = config.baseURL || 'http://localhost:11434';
    }

    get capabilities() {
        return {
            supportsThinking: true,
            supportsVision: true,
            supportsAudio: false,
            supportsStreaming: true,
        };
    }

    async validateConnection() {
        try {
            await axios.get(`${this.baseURL}/api/tags`, { timeout: 5000 });
            return true;
        } catch (error) {
            console.error('Ollama connection validation failed:', error.message);
            return false;
        }
    }

    async listModels() {
        try {
            const response = await axios.get(`${this.baseURL}/api/tags`, { timeout: 5000 });
            return (response.data.models || []).map(m => ({
                id: m.name,
                name: m.name,
                provider: 'ollama',
                capabilities: parseOllamaCapabilities(m),
                details: m.details,
            }));
        } catch (error) {
            console.error('Ollama listModels error:', error.message);
            // Return empty list instead of throwing to avoid breaking unified list
            return [];
        }
    }

    async chat(messages, options = {}) {
        try {
            const response = await axios.post(`${this.baseURL}/api/chat`, {
                model: options.model,
                messages,
                stream: false,
                options: {
                    temperature: options.temperature ?? 0.7,
                    num_predict: options.maxTokens,
                },
            });

            return {
                content: response.data.message.content,
                usage: {
                    prompt_tokens: response.data.prompt_eval_count,
                    completion_tokens: response.data.eval_count,
                },
                raw: response.data,
            };
        } catch (error) {
            console.error('Ollama chat error:', error.message);
            throw error;
        }
    }

    async *streamChat(messages, options = {}) {
        try {
            const response = await axios({
                method: 'post',
                url: `${this.baseURL}/api/chat`,
                data: {
                    model: options.model,
                    messages,
                    stream: true,
                    options: {
                        temperature: options.temperature ?? 0.7,
                        num_predict: options.maxTokens,
                    },
                },
                responseType: 'stream',
            });

            // Simple implementation for Node environment
            for await (const chunk of response.data) {
                const lines = chunk.toString().split('\n');
                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const parsed = JSON.parse(line);
                        if (parsed.message?.content) {
                            yield { content: parsed.message.content, done: false };
                        }
                        if (parsed.done) {
                            yield { done: true };
                        }
                    } catch (e) {
                        // Partial JSON or other error
                    }
                }
            }
        } catch (error) {
            console.error('Ollama streamChat error:', error.message);
            throw error;
        }
    }
}

export default OllamaAdapter;
