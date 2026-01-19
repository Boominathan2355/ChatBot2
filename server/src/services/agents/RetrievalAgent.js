import BaseAgent from './BaseAgent.js';
import Chunk from '../../models/Chunk.model.js';
import EmbeddingService from '../rag/EmbeddingService.js';

/**
 * Retrieval Agent
 * Converts queries to vectors and searches MongoDB for relevant chunks.
 */
class RetrievalAgent extends BaseAgent {
    constructor(config) {
        super(config);
        this.embeddingService = new EmbeddingService(
            config.embeddingProvider || 'openai',
            {
                apiKey: config.embeddingApiKey,
                baseURL: config.embeddingBaseURL,
                model: config.embeddingModel,
            }
        );
    }

    /**
     * Search for relevant documents
     * @param {string} query - The user's query
     * @param {string} userId - Filter by user
     * @param {number} limit - Number of chunks to retrieve
     */
    async execute({ query, userId, limit = 5 }) {
        try {
            // 1. Generate embedding for query
            const [queryVector] = await this.embeddingService.embed([query]);

            // 2. Perform vector search in MongoDB
            // Note: This requires an Atlas Vector Search index configured on the 'embedding' field
            const results = await Chunk.aggregate([
                {
                    $vectorSearch: {
                        index: 'default', // Verify index name in Atlas
                        path: 'embedding',
                        queryVector: queryVector,
                        numCandidates: limit * 10,
                        limit: limit,
                        filter: {
                            // We can add filtering logic here if we denormalize userId to Chunk or lookup
                            // For now, simpler optimization: trust vector search score, filter post-fetch if strictly needed
                            // OR complex lookup in aggregation
                        }
                    }
                },
                // Populate document metadata
                {
                    $lookup: {
                        from: 'documents',
                        localField: 'documentId',
                        foreignField: '_id',
                        as: 'document'
                    }
                },
                {
                    $unwind: '$document'
                },
                // Filter by user ownership security check
                {
                    $match: {
                        'document.userId': userId
                    }
                },
                {
                    $project: {
                        _id: 1,
                        content: 1,
                        score: { $meta: 'vectorSearchScore' },
                        documentName: '$document.originalName',
                        pageNumber: '$metadata.pageNumber',
                    }
                }
            ]);

            return results;
        } catch (error) {
            console.error('RetrievalAgent error:', error);
            // Fallback: If vector search fails (e.g. index not built), return empty
            return [];
        }
    }
}

export default RetrievalAgent;
