import OpenAI from 'openai';
import LLMProvider from '../LLMProvider.js';

class OpenAIAdapter extends LLMProvider {
    constructor(config) {
        super(config);
        this.client = new OpenAI({
            apiKey: config.apiKey,
            baseURL: config.baseURL || undefined,
        });
    }

    get capabilities() {
        return {
            supportsThinking: false,
            supportsVision: true,
            supportsAudio: true,
            supportsStreaming: true,
        };
    }

    async listModels() {
        try {
            const response = await this.client.models.list();
            return response.data
                .filter(m => m.id.includes('gpt') || m.id.includes('o1'))
                .map(m => ({
                    id: m.id,
                    name: m.id,
                    provider: 'openai',
                    capabilities: {
                        vision: m.id.includes('gpt-4o') || m.id.includes('vision'),
                        thinking: m.id.includes('o1'),
                        tools: !m.id.includes('o1-preview'),
                    },
                }));
        } catch (error) {
            console.error('OpenAI listModels error:', error);
            throw error;
        }
    }

    async chat(messages, options = {}) {
        try {
            const response = await this.client.chat.completions.create({
                model: options.model || 'gpt-4o',
                messages,
                temperature: options.temperature ?? 0.7,
                max_tokens: options.maxTokens,
            });

            return {
                content: response.choices[0].message.content,
                usage: response.usage,
                raw: response,
            };
        } catch (error) {
            console.error('OpenAI chat error:', error);
            throw error;
        }
    }

    async *streamChat(messages, options = {}) {
        try {
            const stream = await this.client.chat.completions.create({
                model: options.model || 'gpt-4o',
                messages,
                temperature: options.temperature ?? 0.7,
                max_tokens: options.maxTokens,
                stream: true,
            });

            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content || '';
                if (content) {
                    yield { content, done: false };
                }
            }
            yield { done: true };
        } catch (error) {
            console.error('OpenAI streamChat error:', error);
            throw error;
        }
    }
}

export default OpenAIAdapter;
