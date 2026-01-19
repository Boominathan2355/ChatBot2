import Folder from '../models/Folder.model.js';

/**
 * @route   POST /api/folders
 * @desc    Create a new folder
 * @access  Private
 */
export const createFolder = async (req, res, next) => {
    try {
        const { name, icon, color } = req.body;

        // Get max position for ordering
        const maxPos = await Folder.findOne({ userId: req.user._id })
            .sort({ position: -1 })
            .select('position');

        const folder = await Folder.create({
            userId: req.user._id,
            name,
            icon,
            color,
            position: (maxPos?.position || 0) + 1,
        });

        res.status(201).json({ success: true, data: folder });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Folder with this name already exists' });
        }
        next(error);
    }
};

/**
 * @route   GET /api/folders
 * @desc    List all folders for user
 * @access  Private
 */
export const getFolders = async (req, res, next) => {
    try {
        const folders = await Folder.find({ userId: req.user._id }).sort({ position: 1 });
        res.status(200).json({ success: true, data: folders });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/folders/:id
 * @desc    Update folder
 * @access  Private
 */
export const updateFolder = async (req, res, next) => {
    try {
        const { name, icon, color } = req.body;

        const folder = await Folder.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id, isSystem: false },
            { name, icon, color },
            { new: true }
        );

        if (!folder) {
            return res.status(404).json({ success: false, message: 'Folder not found or cannot be edited' });
        }

        res.status(200).json({ success: true, data: folder });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   DELETE /api/folders/:id
 * @desc    Delete folder (moves conversations to null)
 * @access  Private
 */
export const deleteFolder = async (req, res, next) => {
    try {
        const folder = await Folder.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id,
            isSystem: false,
        });

        if (!folder) {
            return res.status(404).json({ success: false, message: 'Folder not found or cannot be deleted' });
        }

        // Unassign conversations from deleted folder
        const Conversation = (await import('../models/Conversation.model.js')).default;
        await Conversation.updateMany({ folderId: folder._id }, { folderId: null });

        res.status(200).json({ success: true, message: 'Folder deleted' });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/folders/reorder
 * @desc    Reorder folders (drag/drop)
 * @access  Private
 */
export const reorderFolders = async (req, res, next) => {
    try {
        const { order } = req.body; // Array of { id, position }

        const bulkOps = order.map(item => ({
            updateOne: {
                filter: { _id: item.id, userId: req.user._id },
                update: { position: item.position },
            },
        }));

        await Folder.bulkWrite(bulkOps);

        res.status(200).json({ success: true, message: 'Folders reordered' });
    } catch (error) {
        next(error);
    }
};
