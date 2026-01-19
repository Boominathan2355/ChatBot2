import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { addNotification } from './notificationSlice';

// Async thunk to simulate tool execution
export const executeTool = createAsyncThunk(
    'tools/execute',
    async ({ toolId, params }, { dispatch }) => {
        // Simulate delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const result = `Executed ${toolId} with params: ${JSON.stringify(params)}`;

        // Log to Activity Panel
        dispatch(addLog({
            toolId,
            action: 'Execution',
            status: 'success',
            details: result
        }));

        // Notify User
        dispatch(addNotification({
            message: `Tool '${toolId}' executed successfully.`,
            type: 'success'
        }));

        return result;
    }
);

const initialState = {
    tools: [
        {
            id: 'web_search',
            name: 'Web Search',
            description: 'Allows the agent to search the internet for real-time information.',
            icon: 'Globe',
            enabled: true,
            sensitive: false
        },
        {
            id: 'github',
            name: 'GitHub Integration',
            description: 'Access repositories, read code, and create issues.',
            icon: 'Github',
            enabled: false,
            sensitive: true
        },
        {
            id: 'fs',
            name: 'File System',
            description: 'Read and write files to the local sandbox.',
            icon: 'HardDrive',
            enabled: true,
            sensitive: true
        },
        {
            id: 'calculator',
            name: 'Calculator',
            description: 'Perform mathematical calculations.',
            icon: 'Calculator',
            enabled: true,
            sensitive: false
        }
    ],
    logs: [
        { id: 'l1', toolId: 'web_search', action: 'Search', status: 'success', details: 'Query: "React 19 features"', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
        { id: 'l2', toolId: 'fs', action: 'Read File', status: 'denied', details: 'Path: "/etc/passwd"', timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
    ],
    status: 'idle'
};

const toolSlice = createSlice({
    name: 'tools',
    initialState,
    reducers: {
        toggleTool: (state, action) => {
            const tool = state.tools.find(t => t.id === action.payload);
            if (tool) {
                tool.enabled = !tool.enabled;
            }
        },
        addLog: (state, action) => {
            state.logs.unshift({
                id: Date.now().toString(),
                timestamp: new Date().toISOString(),
                ...action.payload
            });
            // Keep log size manageable
            if (state.logs.length > 50) state.logs.pop();
        },
        clearLogs: (state) => {
            state.logs = [];
        }
    }
});

export const { toggleTool, addLog, clearLogs } = toolSlice.actions;
export default toolSlice.reducer;
