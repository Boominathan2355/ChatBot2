/**
 * Base class for all LLM providers.
 * Defines the contract for listing models and chat completion.
 */
class LLMProvider {
    constructor(config = {}) {
        this.config = config;
    }

    /**
     * Capabilities of the provider
     */
    get capabilities() {
        return {
            supportsThinking: false,
            supportsVision: false,
            supportsAudio: false,
            supportsStreaming: true,
        };
    }

    /**
     * List available models for this provider
     * @returns {Promise<Array>} List of model objects
     */
    async listModels() {
        throw new Error('Method listModels() must be implemented');
    }

    /**
     * Send a chat completion request
     * @param {Array} messages - List of message objects {role, content}
     * @param {Object} options - Additional options (model, temperature, etc)
     * @returns {Promise<Object>} The completion response
     */
    async chat(messages, options = {}) {
        throw new Error('Method chat() must be implemented');
    }

    /**
     * Send a streaming chat completion request
     * @param {Array} messages - List of message objects
     * @param {Object} options - Additional options
     * @returns {AsyncGenerator} Generator yielding response chunks
     */
    async *streamChat(messages, options = {}) {
        throw new Error('Method streamChat() must be implemented');
    }

    /**
     * Standardize the output format across providers
     * @param {Object} rawResponse - The raw response from the provider SDK
     * @returns {Object} Standardized response object
     */
    standardizeResponse(rawResponse) {
        return rawResponse;
    }
}

export default LLMProvider;
