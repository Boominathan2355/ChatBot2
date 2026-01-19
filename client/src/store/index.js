import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import chatReducer from './slices/chatSlice';
import modelReducer from './slices/modelSlice';
import uiReducer from './slices/uiSlice';
import fileReducer from './slices/fileSlice';
import notificationReducer from './slices/notificationSlice';
import toolReducer from './slices/toolSlice';

import { socketMiddleware } from './middleware/socketMiddleware';

const store = configureStore({
    reducer: {
        auth: authReducer,
        chat: chatReducer,
        model: modelReducer,
        ui: uiReducer,
        file: fileReducer,
        notification: notificationReducer,
        tools: toolReducer,
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['auth/login/fulfilled', 'auth/refresh/fulfilled'],
            },
        }).concat(socketMiddleware),
    devTools: import.meta.env.DEV,
});

// Persistence Subscription
store.subscribe(() => {
    const state = store.getState();
    try {
        const serialized = JSON.stringify(state.chat);
        localStorage.setItem('chatState', serialized);
    } catch {
        // Ignore write errors
    }
});

export default store;
