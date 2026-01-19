import ProviderFactory from '../llm/ProviderFactory.js';

/**
 * Abstract base class for all agents
 */
class BaseAgent {
    constructor(config = {}) {
        this.config = config;
        this.providerName = config.provider || 'openai';
        this.modelName = config.model || 'gpt-4o';
        this.provider = ProviderFactory.create(this.providerName, config.settings || {});
    }

    /**
     * Execute the agent's main logic
     * @param {Object} input - Input data for the agent
     */
    async execute(input) {
        throw new Error('Method execute() must be implemented');
    }

    /**
     * Call the LLM with messages
     */
    async callLLM(messages, options = {}) {
        return this.provider.chat(messages, {
            ...options,
            model: this.modelName,
        });
    }

    /**
     * Parse JSON output from LLM (even if wrapped in markdown blocks)
     */
    parseJSON(text) {
        try {
            // Remove markdown code blocks if present
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            return JSON.parse(cleanText);
        } catch (error) {
            console.error('Failed to parse JSON from agent output:', text);
            throw new Error('Agent failed to produce valid JSON output');
        }
    }
}

export default BaseAgent;
