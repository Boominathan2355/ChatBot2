import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Mock API Call
export const fetchModels = createAsyncThunk('model/fetchModels', async () => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return [
        { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', capabilities: { vision: true, thinking: false } },
        { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'OpenAI', capabilities: { vision: true, thinking: false } },
        { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', capabilities: { vision: true, thinking: true } },
        { id: 'llama3-70b', name: 'Llama 3 70B', provider: 'Ollama', capabilities: { vision: false, thinking: false } },
        { id: 'deepseek-r1', name: 'DeepSeek R1', provider: 'Ollama', capabilities: { vision: false, thinking: true } },
    ];
});

const initialState = {
    availableModels: [],
    currentModel: 'gpt-4o', // Default or loaded from config
    config: {
        temperature: 0.7,
        maxTokens: 2048,
        topP: 1,
        thinking: false, // New toggle state
    },
    status: 'idle', // idle, loading, succeeded, failed
    error: null,
};

const modelSlice = createSlice({
    name: 'model',
    initialState,
    reducers: {
        setAvailableModels: (state, action) => {
            state.availableModels = action.payload;
        },
        setCurrentModel: (state, action) => {
            state.currentModel = action.payload;
        },
        updateConfig: (state, action) => {
            state.config = { ...state.config, ...action.payload };
        },
        setStatus: (state, action) => {
            state.status = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchModels.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchModels.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.availableModels = action.payload;
            })
            .addCase(fetchModels.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message;
            });
    }
});

export const { setAvailableModels, setCurrentModel, updateConfig, setStatus } = modelSlice.actions;
export default modelSlice.reducer;
