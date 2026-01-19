/**
 * Semantic and token-aware text chunker
 * Uses recursive character splitting with overlap
 */
class TextChunker {
    constructor(options = {}) {
        this.chunkSize = options.chunkSize || 1000;
        this.chunkOverlap = options.chunkOverlap || 200;
        this.separators = options.separators || ['\n\n', '\n', '. ', ' ', ''];
    }

    /**
     * Split text into chunks with metadata
     */
    chunk(text, metadata = {}) {
        const chunks = this.recursiveSplit(text, this.separators);

        return chunks.map((content, index) => ({
            content,
            chunkIndex: index,
            metadata: {
                ...metadata,
                startChar: this.findStartPosition(text, content, index),
                tokenCount: this.estimateTokens(content),
            },
        }));
    }

    /**
     * Recursively split text using separators
     */
    recursiveSplit(text, separators) {
        if (!text || text.length <= this.chunkSize) {
            return text ? [text.trim()] : [];
        }

        const separator = separators[0];
        const remainingSeparators = separators.slice(1);

        if (!separator) {
            // Base case: hard split by character limit
            return this.hardSplit(text);
        }

        const splits = text.split(separator);
        const chunks = [];
        let currentChunk = '';

        for (const split of splits) {
            const testChunk = currentChunk
                ? currentChunk + separator + split
                : split;

            if (testChunk.length <= this.chunkSize) {
                currentChunk = testChunk;
            } else {
                if (currentChunk) {
                    chunks.push(currentChunk.trim());
                }

                if (split.length > this.chunkSize && remainingSeparators.length > 0) {
                    // Recursively split with finer separators
                    const subChunks = this.recursiveSplit(split, remainingSeparators);
                    chunks.push(...subChunks);
                    currentChunk = '';
                } else if (split.length > this.chunkSize) {
                    chunks.push(...this.hardSplit(split));
                    currentChunk = '';
                } else {
                    currentChunk = split;
                }
            }
        }

        if (currentChunk) {
            chunks.push(currentChunk.trim());
        }

        return this.applyOverlap(chunks);
    }

    /**
     * Hard split by character limit
     */
    hardSplit(text) {
        const chunks = [];
        for (let i = 0; i < text.length; i += this.chunkSize - this.chunkOverlap) {
            chunks.push(text.slice(i, i + this.chunkSize).trim());
        }
        return chunks;
    }

    /**
     * Apply overlap between chunks
     */
    applyOverlap(chunks) {
        if (chunks.length <= 1 || this.chunkOverlap === 0) {
            return chunks;
        }

        const overlappedChunks = [chunks[0]];

        for (let i = 1; i < chunks.length; i++) {
            const prevChunk = chunks[i - 1];
            const overlap = prevChunk.slice(-this.chunkOverlap);
            overlappedChunks.push(overlap + chunks[i]);
        }

        return overlappedChunks;
    }

    /**
     * Find approximate start position of chunk in original text
     */
    findStartPosition(text, chunk, index) {
        // Simple approximation based on index
        return Math.max(0, index * (this.chunkSize - this.chunkOverlap));
    }

    /**
     * Estimate token count (rough approximation: ~4 chars per token)
     */
    estimateTokens(text) {
        return Math.ceil(text.length / 4);
    }
}

export default TextChunker;
