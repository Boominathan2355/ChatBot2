import mongoose from 'mongoose';

const chunkSchema = new mongoose.Schema(
    {
        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Document',
            required: true,
            index: true,
        },
        content: {
            type: String,
            required: true,
        },
        chunkIndex: {
            type: Number,
            required: true,
        },
        metadata: {
            pageNumber: Number,
            startChar: Number,
            endChar: Number,
            source: String,
        },
        embedding: {
            type: [Number],
            default: [],
        },
        tokenCount: {
            type: Number,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

// Compound index for efficient document chunk retrieval
chunkSchema.index({ documentId: 1, chunkIndex: 1 });

// Note: For MongoDB Atlas Vector Search, create a vector index via Atlas UI or API:
// {
//   "mappings": {
//     "dynamic": true,
//     "fields": {
//       "embedding": {
//         "type": "knnVector",
//         "dimensions": 1536,
//         "similarity": "cosine"
//       }
//     }
//   }
// }

const Chunk = mongoose.model('Chunk', chunkSchema);

export default Chunk;
