import mongoose from 'mongoose';

const mcpServerSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        baseUrl: {
            type: String,
            required: true,
            trim: true,
        },
        type: {
            type: String,
            enum: ['http-sse', 'stdio'], // stdio reserved for future local usage
            default: 'http-sse',
        },
        enabled: {
            type: Boolean,
            default: true,
        },
        status: {
            type: String,
            enum: ['connected', 'disconnected', 'error'],
            default: 'disconnected',
        },
        lastError: {
            type: String,
        },
        capabilities: {
            tools: { type: Boolean, default: true },
            resources: { type: Boolean, default: false },
            prompts: { type: Boolean, default: false },
        },
    },
    {
        timestamps: true,
    }
);

// Ensure unique server names per user
mcpServerSchema.index({ userId: 1, name: 1 }, { unique: true });

const MCPServer = mongoose.model('MCPServer', mcpServerSchema);

export default MCPServer;
