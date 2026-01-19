import Conversation from '../models/Conversation.model.js';
import Message from '../models/Message.model.js';

/**
 * @route   POST /api/conversations
 * @desc    Create a new conversation
 * @access  Private
 */
export const createConversation = async (req, res, next) => {
    try {
        const { provider, model, type, folderId, inviteCode } = req.body;

        // Validation for temporary chats
        const expiresAt = type === 'temporary' ? new Date(Date.now() + 24 * 60 * 60 * 1000) : null; // 24h default

        const conversation = await Conversation.create({
            userId: req.user._id,
            lastProvider: provider || 'openai',
            lastModel: model || 'gpt-3.5-turbo',
            type: type || 'single',
            folderId: folderId || null,
            expiresAt,
            members: type === 'group' ? [{ userId: req.user._id, role: 'owner' }] : [],
        });

        // Generate invite code if it's a group
        if (type === 'group') {
            conversation.generateInviteCode();
            await conversation.save();
        }

        res.status(201).json({
            success: true,
            data: conversation,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/conversations
 * @desc    Get all conversations for the user
 * @access  Private
 */
export const getConversations = async (req, res, next) => {
    try {
        const { folderId, search } = req.query;

        const query = {
            // Match conversations where user is owner OR a member
            $or: [
                { userId: req.user._id },
                { 'members.userId': req.user._id }
            ],
            isActive: true
        };

        if (folderId) {
            query.folderId = folderId;
        }

        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        const conversations = await Conversation.find(query)
            .sort({ updatedAt: -1 })
            .select('title lastProvider lastModel updatedAt type folderId members.role');

        res.status(200).json({
            success: true,
            count: conversations.length,
            data: conversations,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/conversations/:id
 * @desc    Get single conversation with messages
 * @access  Private
 */
export const getConversation = async (req, res, next) => {
    try {
        const conversation = await Conversation.findOne({
            _id: req.params.id,
            $or: [
                { userId: req.user._id },
                { 'members.userId': req.user._id }
            ],
            isActive: true,
        });

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found',
            });
        }

        const messages = await Message.find({ conversationId: conversation._id }).sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            data: {
                ...conversation.toObject(),
                messages,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/conversations/:id
 * @desc    Update conversation (title, model, settings)
 * @access  Private
 */
export const updateConversation = async (req, res, next) => {
    try {
        const { title, lastProvider, lastModel, settings, folderId } = req.body;

        const updateData = {};
        if (title) updateData.title = title;
        if (lastProvider) updateData.lastProvider = lastProvider;
        if (lastModel) updateData.lastModel = lastModel;
        if (settings) updateData.settings = settings;
        if (folderId !== undefined) updateData.folderId = folderId;
        if (req.body.systemPrompt !== undefined) updateData.systemPrompt = req.body.systemPrompt;
        if (req.body.tone !== undefined) updateData.tone = req.body.tone;

        const conversation = await Conversation.findOneAndUpdate(
            {
                _id: req.params.id,
                // Only owner can update structure, but members might create messages (handled elsewhere)
                // For metadata like title/folder, let's restrict to owner for now? 
                // Or allow members? Single owner model implies owner control.
                userId: req.user._id,
                isActive: true
            },
            updateData,
            { new: true, runValidators: true }
        );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found or unauthorized',
            });
        }

        res.status(200).json({
            success: true,
            data: conversation,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/conversations/join/:inviteCode
 * @desc    Join a group conversation via invite code
 * @access  Private
 */
export const joinGroup = async (req, res, next) => {
    try {
        const { inviteCode } = req.params;

        const conversation = await Conversation.findOne({ inviteCode, type: 'group', isActive: true });

        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Invalid invite code or group not found' });
        }

        // Check if already member
        if (conversation.isMember(req.user._id)) {
            return res.status(200).json({ success: true, data: conversation, message: 'Already a member' });
        }

        // Add member
        conversation.members.push({ userId: req.user._id, role: 'member' });
        await conversation.save();

        // Notify Owner
        try {
            const Notification = (await import('../models/Notification.model.js')).default;
            await Notification.create({
                userId: conversation.userId, // Owner
                type: 'group_invite',
                title: 'New Group Member',
                message: `${req.user.name || 'User'} joined ${conversation.title}`,
                link: `/chat/${conversation._id}`,
                metadata: { conversationId: conversation._id, memberId: req.user._id }
            });
        } catch (err) {
            console.error('Failed to notify owner:', err);
        }

        // Log System Message
        const Message = (await import('../models/Message.model.js')).default;
        await Message.create({
            conversationId: conversation._id,
            role: 'system',
            type: 'event',
            content: `User ${req.user.username || 'Anonymous'} joined the group via invite link.`,
            senderId: req.user._id, // Optional linkage
            provider: 'system',
            model: 'system'
        });

        res.status(200).json({ success: true, data: conversation, message: 'Joined group successfully' });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/conversations/:id/leave
 * @desc    Leave a group conversation
 * @access  Private
 */
export const leaveGroup = async (req, res, next) => {
    try {
        const conversation = await Conversation.findOne({
            _id: req.params.id,
            type: 'group',
            isActive: true
        });

        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Group not found' });
        }

        // Remove user from members
        conversation.members = conversation.members.filter(
            m => m.userId.toString() !== req.user._id.toString()
        );

        // If owner leaves, maybe assign new owner? Or close group?
        // Simple logic: if no members left (or just owner left), chat effectively dead or owner owns it still.

        await conversation.save();

        res.status(200).json({ success: true, message: 'Left group' });
    } catch (error) {
        next(error);
    }
};


/**
 * @route   DELETE /api/conversations/:id
 * @desc    Soft delete conversation
 * @access  Private
 */
export const deleteConversation = async (req, res, next) => {
    try {
        const { hard } = req.query;

        if (hard === 'true') {
            const conversation = await Conversation.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
            if (!conversation) {
                return res.status(404).json({ success: false, message: 'Conversation not found' });
            }

            // Delete messages
            await Message.deleteMany({ conversationId: req.params.id });

            return res.status(200).json({
                success: true,
                message: 'Conversation permanently deleted',
            });
        }

        const conversation = await Conversation.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            { isActive: false },
            { new: true }
        );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found',
            });
        }

        res.status(200).json({
            success: true,
            data: {},
            message: 'Conversation archived',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/conversations/:id/members
 * @desc    Moderate group members (kick, promote, demote)
 * @access  Private (Owner/Admin only)
 */
export const moderateMember = async (req, res, next) => {
    try {
        const { action, targetUserId } = req.body; // action: 'kick' | 'promote' | 'demote'

        // Mock implementation
        res.status(200).json({
            success: true,
            message: `Member ${targetUserId} ${action}ed successfully`,
            data: null
        });
    } catch (error) {
        next(error);
    }
};
