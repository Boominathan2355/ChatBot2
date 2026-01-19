import mongoose from 'mongoose';
import crypto from 'crypto';

const memberSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    role: {
        type: String,
        enum: ['owner', 'member'],
        default: 'member',
    },
    joinedAt: {
        type: Date,
        default: Date.now,
    },
}, { _id: false });

const conversationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        title: {
            type: String,
            default: 'New Chat',
            trim: true,
        },
        type: {
            type: String,
            enum: ['single', 'group', 'temporary'],
            default: 'single',
        },
        folderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Folder',
            default: null,
        },
        members: [memberSchema],
        inviteCode: {
            type: String,
            unique: true,
            sparse: true, // Allow null for non-group chats
        },
        lastProvider: {
            type: String,
            required: true,
        },
        lastModel: {
            type: String,
            required: true,
        },
        settings: {
            temperature: { type: Number, default: 0.7 },
            maxTokens: { type: Number },
            topP: { type: Number },
        },
        systemPrompt: {
            type: String, // Chat-specific override
            trim: true,
        },
        tone: {
            type: String,
            default: 'default',
            enum: ['default', 'formal', 'casual', 'technical', 'creative', 'concise', 'funny'],
        },
        metadata: {
            isFavorite: { type: Boolean, default: false },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        expiresAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Index for listing conversations by user and date
conversationSchema.index({ userId: 1, updatedAt: -1 });

// Index for group membership lookup
conversationSchema.index({ 'members.userId': 1 });

// TTL index for temporary chats (auto-delete after expiresAt)
conversationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Generate unique invite code for group chats
conversationSchema.methods.generateInviteCode = function () {
    this.inviteCode = crypto.randomBytes(8).toString('hex');
    return this.inviteCode;
};

// Check if user is a member
conversationSchema.methods.isMember = function (userId) {
    return this.members.some(m => m.userId.toString() === userId.toString());
};

// Check if user is owner
conversationSchema.methods.isOwner = function (userId) {
    return this.members.some(m =>
        m.userId.toString() === userId.toString() && m.role === 'owner'
    );
};

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
