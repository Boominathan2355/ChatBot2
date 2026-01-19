import Anthropic from '@anthropic-ai/sdk';
import LLMProvider from '../LLMProvider.js';

class AnthropicAdapter extends LLMProvider {
    constructor(config) {
        super(config);
        this.client = new Anthropic({
            apiKey: config.apiKey,
        });
    }

    get capabilities() {
        return {
            supportsThinking: true, // Claude 3.5 Sonnet / Opus support
            supportsVision: true,
            supportsAudio: false,
            supportsStreaming: true,
        };
    }

    async listModels() {
        // Anthropic doesn't have a list models endpoint in the same way OpenAI does,
        // usually we hardcode or fetch from a known list.
        const models = [
            { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'anthropic', capabilities: { vision: true, thinking: true, tools: true } },
            { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', provider: 'anthropic', capabilities: { vision: true, thinking: true, tools: true } },
            { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', provider: 'anthropic', capabilities: { vision: true, thinking: false, tools: true } },
        ];
        return models;
    }

    async chat(messages, options = {}) {
        try {
            const systemMessage = messages.find(m => m.role === 'system')?.content;
            const filteredMessages = messages.filter(m => m.role !== 'system');

            const response = await this.client.messages.create({
                model: options.model || 'claude-3-5-sonnet-20241022',
                max_tokens: options.maxTokens || 4096,
                system: systemMessage,
                messages: filteredMessages,
                temperature: options.temperature ?? 0.7,
            });

            return {
                content: response.content[0].text,
                usage: {
                    prompt_tokens: response.usage.input_tokens,
                    completion_tokens: response.usage.output_tokens,
                },
                raw: response,
            };
        } catch (error) {
            console.error('Anthropic chat error:', error);
            throw error;
        }
    }

    async *streamChat(messages, options = {}) {
        try {
            const systemMessage = messages.find(m => m.role === 'system')?.content;
            const filteredMessages = messages.filter(m => m.role !== 'system');

            const stream = await this.client.messages.create({
                model: options.model || 'claude-3-5-sonnet-20241022',
                max_tokens: options.maxTokens || 4096,
                system: systemMessage,
                messages: filteredMessages,
                temperature: options.temperature ?? 0.7,
                stream: true,
            });

            for await (const event of stream) {
                if (event.type === 'content_block_delta') {
                    yield { content: event.delta.text, done: false };
                }
            }
            yield { done: true };
        } catch (error) {
            console.error('Anthropic streamChat error:', error);
            throw error;
        }
    }
}

export default AnthropicAdapter;
