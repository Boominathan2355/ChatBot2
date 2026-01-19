import { Crown, User, X } from 'lucide-react';
import './MemberList.css';

export default function MemberList({ members, onClose }) {
    return (
        <>
            <div className="member-list-backdrop" onClick={onClose} />
            <div className="member-list-popover glass-panel">
                <div className="popover-header">
                    <h3>Members</h3>
                    <button onClick={onClose}><X size={16} /></button>
                </div>

                <div className="members-scroll">
                    {members.map(member => (
                        <div key={member.id} className="member-row">
                            <div className="member-avatar-small">
                                {member.avatar ? (
                                    <img src={member.avatar} alt={member.name} />
                                ) : (
                                    <User size={14} />
                                )}
                            </div>
                            <div className="member-details">
                                <span className="member-name">{member.name}</span>
                                <span className="member-role">{member.role}</span>
                            </div>
                            {member.role === 'admin' && (
                                <Crown size={14} className="admin-icon" />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
