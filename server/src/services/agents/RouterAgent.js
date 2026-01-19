import BaseAgent from './BaseAgent.js';

/**
 * Router Agent
 * Decides whether a user query requires document retrieval (RAG) or can be answered directly.
 */
class RouterAgent extends BaseAgent {
    constructor(config) {
        super(config);
        this.systemPrompt = `You are a routing assistant. Your job is to classify user queries into one of two categories:
    
1. "RAG": The query requires external knowledge, specific facts, or refers to uploaded documents/context that an AI wouldn't verify know.
2. "DIRECT": The query is conversational, general knowledge, a greeting, or a request for clarification that doesn't need external data.

Output strictly valid JSON:
{
  "route": "RAG" | "DIRECT",
  "reasoning": "brief explanation"
}`;
    }

    async execute({ query, history = [] }) {
        // Basic heuristics to save tokens
        const lowerQuery = query.toLowerCase();
        if (lowerQuery.length < 5 || ['hi', 'hello', 'hey'].includes(lowerQuery)) {
            return { route: 'DIRECT', reasoning: 'Greeting or short query' };
        }

        const messages = [
            { role: 'system', content: this.systemPrompt },
            ...history.slice(-2), // Give a little context
            { role: 'user', content: query },
        ];

        try {
            const response = await this.callLLM(messages, {
                temperature: 0.1, // Low temp for deterministic routing
                response_format: { type: "json_object" } // Force JSON mode if supported
            });

            return this.parseJSON(response.content);
        } catch (error) {
            console.warn('RouterAgent failed, defaulting to RAG:', error.message);
            return { route: 'RAG', reasoning: 'Router failure fallback' };
        }
    }
}

export default RouterAgent;
