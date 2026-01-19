import { createSlice, nanoid } from '@reduxjs/toolkit';

const initialState = {
    notifications: [], // { id, message, type: 'info'|'success'|'warning'|'error', duration }
};

const notificationSlice = createSlice({
    name: 'notification',
    initialState,
    reducers: {
        addNotification: (state, action) => {
            const { message, type = 'info', duration = 3000 } = action.payload;
            state.notifications.push({
                id: nanoid(),
                message,
                type,
                duration,
            });
        },
        removeNotification: (state, action) => {
            state.notifications = state.notifications.filter(n => n.id !== action.payload);
        }
    },
});

export const { addNotification, removeNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
