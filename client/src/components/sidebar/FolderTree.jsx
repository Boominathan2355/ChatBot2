import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFolder, moveChat, setSession, renameFolder, deleteFolder, renameChat, deleteChat } from '../../store/slices/chatSlice';
import { Folder, FolderOpen, MessageSquare, ChevronRight, ChevronDown, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import clsx from 'clsx';
import './FolderTree.css';

export default function FolderTree() {
    const dispatch = useDispatch();
    const { folders, conversations, searchQuery, activeSessionId } = useSelector(state => state.chat);

    // Filter chats if searching
    const filteredChats = conversations.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleDragStart = (e, chatId) => {
        e.dataTransfer.setData('chatId', chatId);
    };

    const handleClusterDrop = (e, folderId) => {
        e.preventDefault();
        const chatId = e.dataTransfer.getData('chatId');
        if (chatId) {
            dispatch(moveChat({ chatId, folderId }));
        }
    };

    const handleDragOver = (e) => e.preventDefault();

    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');

    const startEditing = (e, folder) => {
        e.stopPropagation();
        setEditingId(folder.id);
        setEditName(folder.name);
    };

    const saveRename = (e) => {
        e.stopPropagation();
        if (editName.trim()) {
            dispatch(renameFolder({ folderId: editingId, newName: editName.trim() }));
        }
        setEditingId(null);
    };

    const cancelRename = (e) => {
        e.stopPropagation();
        setEditingId(null);
    };

    const handleDelete = (e, folderId) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this folder? Chats will be moved to Recent.')) {
            dispatch(deleteFolder(folderId));
        }
    };

    // Render a single folder cluster
    const renderFolder = (folder) => {
        const folderChats = filteredChats.filter(c => c.folderId === folder.id);

        // Hide empty folders if searching (optional UX choice)
        if (searchQuery && folderChats.length === 0) return null;

        // Auto-expand if searching
        const isCollapsed = searchQuery ? false : folder.collapsed;
        const isEditing = editingId === folder.id;

        return (
            <div
                key={folder.id}
                className="folder-cluster"
                onDragOver={handleDragOver}
                onDrop={(e) => handleClusterDrop(e, folder.id)}
            >
                <div
                    className="folder-header"
                    onClick={() => !isEditing && dispatch(toggleFolder(folder.id))}
                >
                    <span className="folder-icon">
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                    </span>

                    {isEditing ? (
                        <div className="folder-rename-input-container" onClick={e => e.stopPropagation()}>
                            <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                onClick={e => e.stopPropagation()}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') saveRename(e);
                                    if (e.key === 'Escape') cancelRename(e);
                                }}
                                autoFocus
                                className="folder-rename-input"
                            />
                            <button className="icon-btn-small confirm" onClick={saveRename}><Check size={14} /></button>
                            <button className="icon-btn-small cancel" onClick={cancelRename}><X size={14} /></button>
                        </div>
                    ) : (
                        <>
                            <span className="folder-name">{folder.name}</span>
                            <span className="folder-count">{folderChats.length}</span>
                            {folder.type !== 'system' && (
                                <div className="folder-actions">
                                    <button className="icon-btn-small" onClick={(e) => startEditing(e, folder)} title="Rename">
                                        <Pencil size={12} />
                                    </button>
                                    <button className="icon-btn-small destructive" onClick={(e) => handleDelete(e, folder.id)} title="Delete">
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {!isCollapsed && (
                    <div className="folder-content">
                        {folderChats.map(chat => (
                            <div
                                key={chat.id}
                                className={clsx("history-item", activeSessionId === chat.id && "active")}
                                draggable
                                onDragStart={(e) => handleDragStart(e, chat.id)}
                                onClick={() => dispatch(setSession(chat.id))}
                            >
                                <MessageSquare size={16} />
                                <span className="history-title">{chat.title}</span>
                            </div>
                        ))}
                        {folderChats.length === 0 && (
                            <div className="empty-folder">No chats</div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="folder-tree">
            {folders.map(renderFolder)}
        </div>
    );
}
