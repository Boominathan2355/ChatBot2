import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    sidebarOpen: true,
    activePanel: null, // e.g., 'settings', 'files'
    modals: {}, // { modalId: boolean }
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        toggleSidebar: (state) => {
            state.sidebarOpen = !state.sidebarOpen;
        },
        setSidebarOpen: (state, action) => {
            state.sidebarOpen = action.payload;
        },
        setActivePanel: (state, action) => {
            state.activePanel = action.payload;
        },
        openModal: (state, action) => {
            state.modals[action.payload] = true;
        },
        closeModal: (state, action) => {
            state.modals[action.payload] = false;
        }
    },
});

export const { toggleSidebar, setSidebarOpen, setActivePanel, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;
