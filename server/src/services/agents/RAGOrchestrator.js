import RouterAgent from './RouterAgent.js';
import QueryAnalyzerAgent from './QueryAnalyzerAgent.js';
import RetrievalAgent from './RetrievalAgent.js';
import SynthesisAgent from './SynthesisAgent.js';
import ToolAgent from './ToolAgent.js';

/**
 * RAG Orchestrator
 * Coordinates the agent pipeline: Router -> Retrieval -> Synthesis
 */
class RAGOrchestrator {
    constructor(config, providerSettings) {
        this.config = config;
        this.userId = config.userId;

        // Initialize Agents
        const baseConfig = {
            provider: config.lastProvider || 'openai',
            settings: providerSettings[config.lastProvider || 'openai'],
            model: config.lastModel
        };

        this.router = new RouterAgent(baseConfig);
        this.analyzer = new QueryAnalyzerAgent(baseConfig);
        this.toolAgent = new ToolAgent(baseConfig);
        this.retriever = new RetrievalAgent({
            ...baseConfig,
            embeddingProvider: config.embeddingProvider || 'openai',
            embeddingApiKey: providerSettings[config.embeddingProvider || 'openai']?.apiKey,
            embeddingBaseURL: providerSettings[config.embeddingProvider || 'openai']?.baseURL,
        });
        this.synthesizer = new SynthesisAgent(baseConfig);
    }

    /**
     * Process a user query through the RAG pipeline
     */
    async process({ query, history = [] }) {
        // 1. Router Step
        console.log('[RAG] Analyzing query intent...');
        const routingParams = await this.router.execute({ query, history });
        console.log(`[RAG] Route: ${routingParams.route} (${routingParams.reasoning})`);

        // Direct Answer Path (check for tools first)
        if (routingParams.route === 'DIRECT') {
            console.log('[RAG] Route DIRECT. Checking tool usage...');
            const toolResult = await this.toolAgent.execute({
                query,
                history,
                userId: this.userId
            });

            if (toolResult && toolResult.usedTool) {
                // Tool was used, return the conversation state
                // Note: ToolAgent currently returns { usedTool, toolCalls, toolResults }
                // We need to synthesize a final answer or return the raw result
                // For now, let's return the last tool result content as the answer
                // In a real agent loop, we'd feed this back to LLM to summarize.
                // Let's do a quick summarize step if we have a synthesis agent, or just return result.

                const finalContent = toolResult.toolResults.map(r => r.content).join('\n\n');
                return {
                    route: 'TOOL',
                    content: finalContent, // Raw tool output for now
                    formattedContent: true // Flag to tell UI to render as is or markdown
                };
            }

            return {
                route: 'DIRECT',
                reasoning: routingParams.reasoning,
                fallbackToStandard: true
            };
        }

        // 2. Query Analysis Step
        console.log('[RAG] Optimizing query...');
        const { optimizedQuery } = await this.analyzer.execute({ query, history });
        console.log(`[RAG] Optimized Query: "${optimizedQuery}"`);

        // 3. Retrieval Step
        console.log('[RAG] Retrieving documents...');
        const contextChunks = await this.retriever.execute({
            query: optimizedQuery,
            userId: this.userId
        });
        console.log(`[RAG] Retrieved ${contextChunks.length} relevant chunks`);

        // 4. Synthesis Step
        console.log('[RAG] Synthesizing answer...');
        const result = await this.synthesizer.execute({
            query,
            contextChunks,
            history
        });

        return {
            route: 'RAG',
            content: result.content,
            citations: result.citations,
            contextUsed: contextChunks.length,
        };
    }
}

export default RAGOrchestrator;
