import { Users, Info, Settings } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import MemberList from './MemberList';
import './GroupHeader.css';

export default function GroupHeader() {
    const { activeGroup } = useSelector(state => state.chat);
    const [showMembers, setShowMembers] = useState(false);

    if (!activeGroup) return null;

    return (
        <div className="group-header glass-panel">
            <div className="group-info">
                <div className="group-avatar">
                    <Users size={20} />
                </div>
                <div className="group-meta">
                    <h2 className="group-name">{activeGroup.name}</h2>
                    <span className="member-count" onClick={() => setShowMembers(!showMembers)}>
                        {activeGroup.members.length} members
                    </span>
                </div>
            </div>

            <div className="group-actions">
                <div className="context-badge">
                    <Info size={14} /> Shared Context
                </div>
                <button className="header-icon-btn">
                    <Settings size={18} />
                </button>
            </div>

            {showMembers && (
                <MemberList
                    members={activeGroup.members}
                    onClose={() => setShowMembers(false)}
                />
            )}
        </div>
    );
}
