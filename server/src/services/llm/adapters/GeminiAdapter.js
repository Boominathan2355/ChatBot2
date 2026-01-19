import { GoogleGenerativeAI } from '@google/generative-ai';
import LLMProvider from '../LLMProvider.js';

class GeminiAdapter extends LLMProvider {
    constructor(config) {
        super(config);
        this.genAI = new GoogleGenerativeAI(config.apiKey);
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
        // Gemini models are usually fixed or fetched via discovery
        return [
            { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'gemini', capabilities: { vision: true, thinking: false, tools: true } },
            { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'gemini', capabilities: { vision: true, thinking: false, tools: true } },
        ];
    }

    async chat(messages, options = {}) {
        try {
            const model = this.genAI.getGenerativeModel({
                model: options.model || 'gemini-1.5-flash',
            });

            const history = messages.slice(0, -1).map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }],
            }));

            const lastMessage = messages[messages.length - 1].content;

            const chat = model.startChat({
                history,
                generationConfig: {
                    temperature: options.temperature ?? 0.7,
                    maxOutputTokens: options.maxTokens,
                },
            });

            const result = await chat.sendMessage(lastMessage);
            const response = await result.response;

            return {
                content: response.text(),
                usage: {
                    prompt_tokens: response.usageMetadata?.promptTokenCount,
                    completion_tokens: response.usageMetadata?.candidatesTokenCount,
                },
                raw: response,
            };
        } catch (error) {
            console.error('Gemini chat error:', error);
            throw error;
        }
    }

    async *streamChat(messages, options = {}) {
        try {
            const model = this.genAI.getGenerativeModel({
                model: options.model || 'gemini-1.5-flash',
            });

            const history = messages.slice(0, -1).map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }],
            }));

            const lastMessage = messages[messages.length - 1].content;

            const chat = model.startChat({
                history,
                generationConfig: {
                    temperature: options.temperature ?? 0.7,
                    maxOutputTokens: options.maxTokens,
                },
            });

            const result = await chat.sendMessageStream(lastMessage);

            for await (const chunk of result.stream) {
                const text = chunk.text();
                if (text) {
                    yield { content: text, done: false };
                }
            }
            yield { done: true };
        } catch (error) {
            console.error('Gemini streamChat error:', error);
            throw error;
        }
    }
}

export default GeminiAdapter;
