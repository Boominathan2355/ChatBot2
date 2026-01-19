import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Users, ArrowRight, Loader } from 'lucide-react';
import { joinGroup } from '../store/slices/chatSlice';
import './JoinPage.css';

export default function JoinPage() {
    const { token } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [status, setStatus] = useState('idle'); // idle, joining, success, error
    const [groupInfo, setGroupInfo] = useState(null);

    // Mock fetching group info
    useEffect(() => {
        // Simulate API call to validate token
        setTimeout(() => {
            setGroupInfo({
                name: "Project Titan",
                members: 12,
                description: "Collaborative workspace for the Titan initiative."
            });
        }, 800);
    }, [token]);

    const handleJoin = async () => {
        setStatus('joining');
        try {
            await dispatch(joinGroup({ token })).unwrap();
            setStatus('success');
            setTimeout(() => navigate('/'), 1000); // Redirect to chat
        } catch (err) {
            setStatus('error');
        }
    };

    if (!groupInfo) {
        return (
            <div className="join-page">
                <div className="loading-spinner">
                    <Loader className="animate-spin" size={32} />
                </div>
            </div>
        );
    }

    return (
        <div className="join-page">
            <div className="join-card glass-panel">
                <div className="icon-wrapper">
                    <Users size={40} />
                </div>

                <h1>Join <strong>{groupInfo.name}</strong></h1>
                <p className="description">{groupInfo.description}</p>

                <div className="meta-info">
                    <span>{groupInfo.members} Members</span>
                    <span>•</span>
                    <span>14 Shared Files</span>
                </div>

                <div className="action-area">
                    {status === 'joining' ? (
                        <button className="join-btn loading" disabled>
                            <Loader className="animate-spin" size={20} />
                            Joining...
                        </button>
                    ) : status === 'success' ? (
                        <button className="join-btn success" disabled>
                            Welcome! Redirecting...
                        </button>
                    ) : (
                        <button className="join-btn" onClick={handleJoin}>
                            Join Group <ArrowRight size={18} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
