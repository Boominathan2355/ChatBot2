import mongoose from 'mongoose';

const readReceiptSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    readAt: {
        type: Date,
        default: Date.now,
    },
}, { _id: false });

const messageSchema = new mongoose.Schema(
    {
        conversationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Conversation',
            required: true,
            index: true,
        },
        // For groups, senderId indicates which user sent it. 
        // Null/System ID for AI or System Events.
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        senderName: {
            type: String, // Snapshot name in case user deletes account
        },
        role: {
            type: String,
            enum: ['user', 'assistant', 'system'],
            required: true,
        },
        // 'text' = normal message, 'event' = "User joined", etc., 'audio' = Voice note
        type: {
            type: String,
            enum: ['text', 'event', 'audio'],
            default: 'text',
        },
        content: {
            type: String, // Transcript or text content
            default: '',
        },
        reasoning: {
            type: String, // Chain of thought content
        },
        // Audio specific fields
        audioUrl: {
            type: String, // Path to stored file
        },
        duration: {
            type: Number, // Seconds
        },
        // Vision specific fields
        images: {
            type: [String], // Array of paths/URLs
            default: [],
        },
        provider: {
            type: String,
            default: 'system', // 'openai', 'ollama', or 'system'
        },
        model: {
            type: String,
            default: 'system',
        },
        readBy: [readReceiptSchema],
        usage: {
            prompt_tokens: Number,
            completion_tokens: Number,
            total_tokens: Number,
        },
        metadata: {
            latency: Number,
            finishReason: String,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

// Index for fetching history in order
messageSchema.index({ conversationId: 1, createdAt: 1 });

const Message = mongoose.model('Message', messageSchema);

export default Message;
