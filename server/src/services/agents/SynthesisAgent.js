import BaseAgent from './BaseAgent.js';

/**
 * Synthesis Agent
 * Generates the final answer using retrieved context and citations.
 */
class SynthesisAgent extends BaseAgent {
    constructor(config) {
        super(config);
        this.systemPrompt = `You are a helpful assistant. Answer the user's question using ONLY the provided context.
    
Rules:
1. If the answer is not in the context, say "I couldn't find that information in the documents."
2. Cite your sources using [DocName, Page X] format at the end of relevant sentences.
3. Be concise and professional.
4. Do not mention "provided context" explicitly, just answer naturally.`;
    }

    async execute({ query, contextChunks, history = [] }) {
        if (!contextChunks || contextChunks.length === 0) {
            return {
                content: "I couldn't find any relevant documents to answer your question.",
                citations: [],
            };
        }

        // Format context for LLM
        const contextText = contextChunks.map((chunk, i) => {
            return `[Source ${i + 1}]: ${chunk.content}\n(Metadata: ${chunk.documentName}, Page ${chunk.pageNumber || 'N/A'})`;
        }).join('\n\n');

        const messages = [
            { role: 'system', content: this.systemPrompt },
            ...history.slice(-2), // Short history
            {
                role: 'user',
                content: `Context:\n${contextText}\n\nQuestion: ${query}`
            },
        ];

        const response = await this.callLLM(messages, { temperature: 0.3 });

        return {
            content: response.content,
            citations: contextChunks.map(c => ({
                documentName: c.documentName,
                pageNumber: c.pageNumber,
                score: c.score
            })),
        };
    }
}

export default SynthesisAgent;
