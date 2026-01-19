import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema(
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
            maxlength: 50,
        },
        icon: {
            type: String,
            default: 'folder',
        },
        position: {
            type: Number,
            default: 0,
        },
        isSystem: {
            type: Boolean,
            default: false,
        },
        color: {
            type: String,
            default: '#6366f1',
        },
    },
    {
        timestamps: true,
    }
);

// Unique folder names per user
folderSchema.index({ userId: 1, name: 1 }, { unique: true });

// Quick sort by position
folderSchema.index({ userId: 1, position: 1 });

const Folder = mongoose.model('Folder', folderSchema);

export default Folder;
