import Document from '../../models/Document.model.js';
import Chunk from '../../models/Chunk.model.js';
import TextExtractor from './TextExtractor.js';
import TextChunker from './TextChunker.js';
import EmbeddingService from './EmbeddingService.js';

/**
 * Orchestrates the document ingestion pipeline:
 * 1. Extract text
 * 2. Chunk text
 * 3. Generate embeddings
 * 4. Store in database
 */
class IngestionPipeline {
    constructor(userSettings = {}) {
        this.userSettings = userSettings;
        this.chunker = new TextChunker({ chunkSize: 1000, chunkOverlap: 200 });
    }

    /**
     * Process a document through the full pipeline
     */
    async process(documentId) {
        const document = await Document.findById(documentId);
        if (!document) {
            throw new Error(`Document not found: ${documentId}`);
        }

        try {
            // Mark as processing
            document.status = 'processing';
            await document.save();

            // 1. Extract text
            const extraction = await TextExtractor.extract(
                document.storagePath,
                document.mimeType
            );

            // 2. Chunk text
            const chunks = this.chunker.chunk(extraction.text, {
                source: document.originalName,
                documentId: document._id,
            });

            // 3. Generate embeddings
            const embeddingService = this.getEmbeddingService(document);
            const texts = chunks.map(c => c.content);
            const embeddings = await embeddingService.embed(texts);

            // 4. Store chunks with embeddings
            const chunkDocs = chunks.map((chunk, i) => ({
                documentId: document._id,
                content: chunk.content,
                chunkIndex: chunk.chunkIndex,
                metadata: chunk.metadata,
                embedding: embeddings[i],
                tokenCount: chunk.metadata.tokenCount,
            }));

            await Chunk.insertMany(chunkDocs);

            // 5. Update document status
            document.status = 'completed';
            document.totalChunks = chunkDocs.length;
            document.metadata = {
                ...document.metadata,
                ...extraction.metadata,
                wordCount: extraction.text.split(/\s+/).length,
            };
            await document.save();

            return { success: true, chunks: chunkDocs.length };
        } catch (error) {
            document.status = 'failed';
            document.processingError = error.message;
            await document.save();
            throw error;
        }
    }

    /**
     * Get embedding service based on document or user settings
     */
    getEmbeddingService(document) {
        const provider = document.embeddingProvider || this.userSettings.embeddingProvider || 'openai';
        const settings = this.userSettings.providerSettings?.[provider] || {};

        return new EmbeddingService(provider, {
            apiKey: settings.apiKey,
            baseURL: settings.baseURL,
            model: document.embeddingModel || settings.embeddingModel,
        });
    }
}

export default IngestionPipeline;
