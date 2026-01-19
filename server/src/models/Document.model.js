import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        originalName: {
            type: String,
            required: true,
        },
        storagePath: {
            type: String,
            required: true,
        },
        mimeType: {
            type: String,
            required: true,
        },
        fileSize: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'processing', 'completed', 'failed'],
            default: 'pending',
        },
        processingError: {
            type: String,
        },
        totalChunks: {
            type: Number,
            default: 0,
        },
        metadata: {
            pageCount: Number,
            wordCount: Number,
            language: String,
            extractedWith: String,
        },
        embeddingProvider: {
            type: String,
            default: 'openai',
        },
        embeddingModel: {
            type: String,
            default: 'text-embedding-3-small',
        },
    },
    {
        timestamps: true,
    }
);

documentSchema.index({ userId: 1, status: 1, createdAt: -1 });

const Document = mongoose.model('Document', documentSchema);

export default Document;
