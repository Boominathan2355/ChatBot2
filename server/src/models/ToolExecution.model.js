import mongoose from 'mongoose';

const toolExecutionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        conversationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Conversation',
            required: true,
        },
        toolName: {
            type: String,
            required: true,
        },
        arguments: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'rejected'],
            default: 'pending',
        },
        result: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },
        error: {
            type: String,
            default: null,
        },
        requiresApproval: {
            type: Boolean,
            default: false,
        },
        approvedAt: {
            type: Date,
        },
        executedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Index for fetching pending approvals
toolExecutionSchema.index({ userId: 1, status: 1 });

const ToolExecution = mongoose.model('ToolExecution', toolExecutionSchema);

export default ToolExecution;
