import User from '../models/User.model.js';

/**
 * @route   PUT /api/user/profile
 * @desc    Update user profile (name, custom instructions)
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
    try {
        const { name, defaultSystemPrompt, customInstructions, defaultTone } = req.body;

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (defaultSystemPrompt !== undefined) updateData.defaultSystemPrompt = defaultSystemPrompt;
        if (customInstructions !== undefined) updateData.customInstructions = customInstructions;
        if (defaultTone !== undefined) updateData.defaultTone = defaultTone;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password -refreshTokens');

        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/user/profile
 * @desc    Get user profile
 * @access  Private
 */
export const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select('-password -refreshTokens');
        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/user/export
 * @desc    Export all user data as JSON
 * @access  Private
 */
export const exportData = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const User = (await import('../models/User.model.js')).default;
        const Conversation = (await import('../models/Conversation.model.js')).default;
        const Message = (await import('../models/Message.model.js')).default;

        // Fetch all data in parallel
        const [user, conversations, logs] = await Promise.all([
            User.findById(userId).lean(),
            Conversation.find({ userId }).lean(),
            // Ideally we get messages via conversation IDs
            import('../models/ToolExecution.model.js').then(m => m.default.find({ userId }).lean()).catch(() => [])
        ]);

        const conversationIds = conversations.map(c => c._id);
        const allMessages = await Message.find({ conversationId: { $in: conversationIds } }).lean();

        const data = {
            user,
            conversations,
            messages: allMessages,
            toolExecutions: logs || [],
            exportedAt: new Date(),
        };

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename=chatbot-export-${userId}.json`);
        res.status(200).send(JSON.stringify(data, null, 2));
    } catch (error) {
        next(error);
    }
};

/**
 * @route   DELETE /api/user/account
 * @desc    Permanently delete account and all data
 * @access  Private
 */
export const deleteAccount = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { confirmation } = req.body;
        const User = (await import('../models/User.model.js')).default;
        const Conversation = (await import('../models/Conversation.model.js')).default;
        const Message = (await import('../models/Message.model.js')).default;

        if (confirmation !== 'DELETE') {
            return res.status(400).json({ success: false, message: 'Confirmation string "DELETE" is required' });
        }

        // 1. Delete RAG Documents
        const Document = (await import('../models/Document.model.js')).default;
        const Chunk = (await import('../models/Chunk.model.js')).default;

        await Document.deleteMany({ userId });
        await Chunk.deleteMany({ userId });

        // 2. Delete Conversations & Messages
        const conversations = await Conversation.find({ userId });
        const conversationIds = conversations.map(c => c._id);

        await Message.deleteMany({ conversationId: { $in: conversationIds } });
        await Conversation.deleteMany({ userId });

        // 3. Delete Tool Logs
        const ToolExecution = (await import('../models/ToolExecution.model.js')).default;
        await ToolExecution.deleteMany({ userId });

        // 4. Delete User
        await User.findByIdAndDelete(userId);

        res.status(200).json({ success: true, message: 'Account permanently deleted' });
    } catch (error) {
        next(error);
    }
};
