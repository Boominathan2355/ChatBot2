import { Search, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchQuery, setSession, clearMessages } from '../../store/slices/chatSlice';
import './SidebarSearch.css';

// Sidebar Search Component
export default function SidebarSearch() {
    const dispatch = useDispatch();
    const query = useSelector(state => state.chat.searchQuery);

    const handleNewChat = () => {
        dispatch(setSearchQuery(''));
        dispatch(setSession(null));
        dispatch(clearMessages());
    };

    return (
        <div className="sidebar-search-container">
            <button className="new-chat-btn-full" onClick={handleNewChat} aria-label="New Chat" title="New Chat">
                <Plus size={16} />
                <span>New Chat</span>
            </button>
            <div className="sidebar-search">
                <Search size={16} className="search-icon" />
                <input
                    type="text"
                    placeholder="Search chats..."
                    value={query}
                    onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                    className="search-input"
                />
            </div>
        </div>
    );
}
