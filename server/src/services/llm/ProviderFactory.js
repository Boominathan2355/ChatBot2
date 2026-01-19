import OpenAIAdapter from './adapters/OpenAIAdapter.js';
import AnthropicAdapter from './adapters/AnthropicAdapter.js';
import GeminiAdapter from './adapters/GeminiAdapter.js';
import OllamaAdapter from './adapters/OllamaAdapter.js';

class ProviderFactory {
    /**
     * Create an instance of the requested LLM provider
     * @param {string} provider - Provider name (openai, anthropic, gemini, ollama)
     * @param {Object} config - Provider configuration (apiKey, baseURL, etc)
     * @returns {LLMProvider} Provider implementation
     */
    static create(provider, config = {}) {
        switch (provider.toLowerCase()) {
            case 'openai':
                return new OpenAIAdapter(config);
            case 'anthropic':
                return new AnthropicAdapter(config);
            case 'gemini':
                return new GeminiAdapter(config);
            case 'ollama':
                return new OllamaAdapter(config);
            default:
                throw new Error(`Unsupported LLM provider: ${provider}`);
        }
    }

    /**
     * Auto-detect provider from a model name or URL if possible
     */
    static detectProvider(modelName) {
        if (modelName.startsWith('gpt-')) return 'openai';
        if (modelName.startsWith('claude-')) return 'anthropic';
        if (modelName.startsWith('gemini-')) return 'gemini';
        return 'ollama'; // Default for local/ollama
    }
}

export default ProviderFactory;
