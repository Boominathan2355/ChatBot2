import BaseAgent from './BaseAgent.js';

/**
 * Query Analyzer Agent
 * Rewrites user queries to be self-contained and optimized for vector search.
 */
class QueryAnalyzerAgent extends BaseAgent {
    constructor(config) {
        super(config);
        this.systemPrompt = `You are a query optimization assistant. Your task is to rewrite the user's latest query to be self-contained and optimized for vector search retrieval.

Rules:
1. Resolve pronouns (it, he, they) using the chat history.
2. Remove conversational filler ("Can you tell me...", "I was wondering...").
3. Keep the core intent and keywords.
4. Output specific keywords or a declarative statement suitable for semantic search.
5. If the query is already self-contained, output it as is.

Output strictly valid JSON:
{
  "optimizedQuery": "string",
  "keywords": ["array", "of", "strings"]
}`;
    }

    async execute({ query, history = [] }) {
        if (history.length === 0) {
            return { optimizedQuery: query, keywords: [] };
        }

        const messages = [
            { role: 'system', content: this.systemPrompt },
            ...history.slice(-2),
            { role: 'user', content: `Current Query: ${query}` },
        ];

        try {
            const response = await this.callLLM(messages, {
                temperature: 0.1,
                response_format: { type: "json_object" }
            });

            return this.parseJSON(response.content);
        } catch (error) {
            console.warn('QueryAnalyzer failed, using original query:', error.message);
            return { optimizedQuery: query, keywords: [] };
        }
    }
}

export default QueryAnalyzerAgent;
