import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';

// Mock File Upload Thunk
export const uploadFile = createAsyncThunk(
    'file/uploadFile',
    async (file, { dispatch }) => {
        const id = uuidv4();

        // 1. Add to Queue
        dispatch(queueUpload({ id, name: file.name, size: file.size, progress: 0 }));

        // 2. Simulate Upload Progress
        for (let i = 10; i <= 100; i += 20) {
            await new Promise(resolve => setTimeout(resolve, 200));
            dispatch(updateProgress({ id, progress: i }));
        }

        // 3. Complete
        dispatch(uploadComplete({
            id,
            file: {
                id,
                name: file.name,
                type: file.type,
                url: URL.createObjectURL(file) // Mock URL
            }
        }));
    }
);

const initialState = {
    uploads: {}, // Active uploads by ID: { [id]: { progress, ... } }
    attachments: [], // Completed files ready to send
    isDragging: false,
};

const fileSlice = createSlice({
    name: 'file',
    initialState,
    reducers: {
        setDragging: (state, action) => {
            state.isDragging = action.payload;
        },
        queueUpload: (state, action) => {
            const { id, name, size, progress } = action.payload;
            state.uploads[id] = { id, name, size, progress, status: 'uploading' };
        },
        updateProgress: (state, action) => {
            const { id, progress } = action.payload;
            if (state.uploads[id]) {
                state.uploads[id].progress = progress;
            }
        },
        uploadComplete: (state, action) => {
            const { id, file } = action.payload;
            delete state.uploads[id];
            state.attachments.push(file);
        },
        removeAttachment: (state, action) => {
            state.attachments = state.attachments.filter(f => f.id !== action.payload);
        },
        clearAttachments: (state) => {
            state.attachments = [];
        }
    },
});

export const { setDragging, queueUpload, updateProgress, uploadComplete, removeAttachment, clearAttachments } = fileSlice.actions;
export default fileSlice.reducer;
