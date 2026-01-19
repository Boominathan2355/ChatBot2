import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Mock Streaming Thunk
export const sendMessage = createAsyncThunk(
    'chat/sendMessage',
    async ({ content }, { dispatch, getState }) => {
        const state = getState().chat;
        let sessionId = state.activeSessionId;

        // 0. If no active session (New Chat), create one
        if (!sessionId) {
            sessionId = Date.now().toString();
            // Dispatch action to create conversation entry
            dispatch(createChat({
                id: sessionId,
                title: content.slice(0, 30) + (content.length > 30 ? '...' : ''), // Auto-title
                folderId: 'recent',
                date: new Date().toISOString()
            }));
            dispatch(setSession(sessionId));
        }

        // 1. Add User Message immediately (Optimistic)
        const userMessage = {
            id: Date.now().toString(),
            chatId: sessionId, // Associate with session
            role: 'user',
            content: content,
            timestamp: new Date().toISOString()
        };
        dispatch(addMessage(userMessage));

        // 2. Simulate Network Delay
        await new Promise(resolve => setTimeout(resolve, 600));

        // 3. Create Assistant Message Placeholder
        const assistantId = (Date.now() + 1).toString();
        dispatch(addMessage({
            id: assistantId,
            role: 'assistant',
            content: '', // Start empty
            controls: { thinking: false }
        }));

        dispatch(setTyping(true));

        // 4. Simulate Streaming Response (Chunks)
        const mockResponse = `Here is a simulated response to: "${content}"\n\nI can render **Markdown** and code blocks:\n\n\`\`\`javascript\nconsole.log("Hello World");\n\`\`\`\n\nLet me know if you need anything else!`;
        const chunks = mockResponse.split(/(.{1,5})/g).filter(Boolean);

        for (const chunk of chunks) {
            await new Promise(resolve => setTimeout(resolve, 30)); // 30ms per chunk
            dispatch(appendToken({ id: assistantId, token: chunk }));
        }

        dispatch(setTyping(false));
    }
);

// Async Thunk to join a group
export const joinGroup = createAsyncThunk(
    'chat/joinGroup',
    async ({ token }, { dispatch }) => {
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API

        // Mock success
        const newGroup = {
            id: 'group-123',
            name: 'Project Titan',
            type: 'group',
            folderId: 'groups',
            members: [
                { id: 'u1', name: 'Alice', role: 'admin', avatar: '/avatars/1.png' },
                { id: 'u2', name: 'Bob', role: 'member', avatar: '/avatars/2.png' },
                { id: 'curr', name: 'You', role: 'member', avatar: '/avatars/me.png' }
            ]
        };
        return newGroup;
    }
);

// Load from localStorage if available
const loadState = () => {
    try {
        const serialized = localStorage.getItem('chatState');
        if (serialized === null) return undefined;
        return JSON.parse(serialized);
    } catch (err) {
        return undefined;
    }
};

const savedState = loadState();

const initialState = savedState ? {
    ...savedState,
    typing: false,
    status: 'idle',
    error: null,
    typingUsers: savedState.typingUsers || {}
} : {
    messages: [], // Array of message objects (for active chat)
    messagesByChatId: {}, // Persistent history: { [chatId]: [messages] }
    activeSessionId: null, // Current conversation ID
    activeGroup: null, // If chat is a group
    typing: false, // Is assistant generating?
    status: 'idle', // idle | loading | failed
    error: null,
    typingUsers: {}, // { [chatId]: { [userId]: isTyping } }

    // History & Folders
    folders: [
        { id: 'groups', name: 'Group Chats', type: 'system', collapsed: false },
        { id: 'project', name: 'Project Work', type: 'user', collapsed: false },
        { id: 'writing', name: 'Writing', type: 'user', collapsed: false },
        { id: 'recent', name: 'Recent Chats', type: 'system', collapsed: false },
    ],
    conversations: [
        { id: 'c1', title: 'React Architecture', folderId: 'project', date: '2023-10-01' },
        { id: 'c2', title: 'Blog Post Draft', folderId: 'writing', date: '2023-10-02' },
        { id: 'c3', title: 'Quick Question', folderId: 'recent', date: '2023-10-05' },
    ],
    searchQuery: '',
};

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        addMessage: (state, action) => {
            state.messages.push(action.payload);
            // Sync to history
            const chatId = state.activeSessionId || action.payload.chatId;
            if (chatId) {
                if (!state.messagesByChatId[chatId]) state.messagesByChatId[chatId] = [];
                state.messagesByChatId[chatId].push(action.payload);
            }
        },
        appendToken: (state, action) => {
            const { id, token } = action.payload;
            const message = state.messages.find(m => m.id === id);
            if (message) {
                message.content += token;
            }
            // Sync to history
            if (state.activeSessionId && state.messagesByChatId[state.activeSessionId]) {
                const histMsg = state.messagesByChatId[state.activeSessionId].find(m => m.id === id);
                if (histMsg) histMsg.content += token;
            }
        },
        setSession: (state, action) => {
            state.activeSessionId = action.payload;
            state.messages = []; // Clear current view

            // Load history if exists
            if (action.payload && state.messagesByChatId[action.payload]) {
                state.messages = [...state.messagesByChatId[action.payload]];
            }
        },
        setTyping: (state, action) => {
            state.typing = action.payload;
        },
        updateTypingStatus: (state, action) => {
            const { chatId, userId, isTyping } = action.payload;
            if (!state.typingUsers[chatId]) {
                state.typingUsers[chatId] = {};
            }
            if (isTyping) {
                state.typingUsers[chatId][userId] = true;
            } else {
                delete state.typingUsers[chatId][userId];
            }
        },
        clearMessages: (state) => {
            state.messages = [];
        },
        // Folder Actions
        toggleFolder: (state, action) => {
            const folder = state.folders.find(f => f.id === action.payload);
            if (folder) folder.collapsed = !folder.collapsed;
        },
        createFolder: (state, action) => {
            const newFolder = {
                id: Date.now().toString(),
                name: action.payload,
                type: 'user',
                collapsed: false
            };
            // Insert before 'recent' (which should be last)
            const recentIndex = state.folders.findIndex(f => f.id === 'recent');
            if (recentIndex !== -1) {
                state.folders.splice(recentIndex, 0, newFolder);
            } else {
                state.folders.push(newFolder);
            }
        },
        moveChat: (state, action) => {
            const { chatId, folderId } = action.payload;
            const chat = state.conversations.find(c => c.id === chatId);
            if (chat) chat.folderId = folderId;
        },
        renameFolder: (state, action) => {
            const { folderId, newName } = action.payload;
            const folder = state.folders.find(f => f.id === folderId);
            if (folder) folder.name = newName;
        },
        deleteFolder: (state, action) => {
            const folderId = action.payload;
            // Prevent deleting system folders
            const folder = state.folders.find(f => f.id === folderId);
            if (!folder || folder.type === 'system') return;

            // Move chats to 'recent' (or unassign folderId)
            state.conversations.forEach(chat => {
                if (chat.folderId === folderId) {
                    chat.folderId = 'recent';
                }
            });

            // Remove folder
            state.folders = state.folders.filter(f => f.id !== folderId);
        },
        createChat: (state, action) => {
            state.conversations.unshift(action.payload);
            const chatId = action.payload.id;
            state.activeSessionId = chatId;
            state.messages = []; // Clear view for new chat
            state.messagesByChatId[chatId] = []; // Init history
        },
        renameChat: (state, action) => {
            const { chatId, newTitle } = action.payload;
            const chat = state.conversations.find(c => c.id === chatId);
            if (chat) chat.title = newTitle;
        },
        deleteChat: (state, action) => {
            const chatId = action.payload;
            state.conversations = state.conversations.filter(c => c.id !== chatId);
            if (state.messagesByChatId[chatId]) {
                delete state.messagesByChatId[chatId];
            }
            if (state.activeSessionId === chatId) {
                state.activeSessionId = null;
                state.messages = [];
            }
        },
        createChat: (state, action) => {
            state.conversations.unshift(action.payload);
            state.activeSessionId = action.payload.id;
        },
        reorderFolders: (state, action) => {
            const { activeIndex, overIndex } = action.payload;
            const [movedFolder] = state.folders.splice(activeIndex, 1);
            state.folders.splice(overIndex, 0, movedFolder);
        },
        setSearchQuery: (state, action) => {
            state.searchQuery = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(sendMessage.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(sendMessage.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(sendMessage.rejected, (state) => {
                state.status = 'failed';
                state.isTyping = false;
            });

        // Join Group
        builder.addCase(joinGroup.fulfilled, (state, action) => {
            state.activeGroup = action.payload;
            state.activeSessionId = action.payload.id;

            // Add to conversations logic if not present
            if (!state.conversations.find(c => c.id === action.payload.id)) {
                state.conversations.push({
                    id: action.payload.id,
                    title: action.payload.name,
                    folderId: 'groups',
                    date: new Date().toISOString()
                });
            }

            // Add a system welcome message
            state.messages.push({
                id: Date.now().toString(),
                role: 'system',
                content: `You joined ${action.payload.name}`
            });
        });
    }
});

export const {
    addMessage, appendToken, setSession, setTyping, updateTypingStatus, clearMessages,
    toggleFolder, createFolder, moveChat, setSearchQuery,
    renameFolder, deleteFolder, reorderFolders, renameChat, deleteChat, createChat
} = chatSlice.actions;
export default chatSlice.reducer;
