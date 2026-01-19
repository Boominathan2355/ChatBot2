import { useSelector, useDispatch } from 'react-redux';
import { clearLogs } from '../../store/slices/toolSlice';
import { Activity, Clock, Trash2, CheckCircle, XCircle } from 'lucide-react';
import clsx from 'clsx';
import './ActivityLog.css';

export default function ActivityLog() {
    const dispatch = useDispatch();
    const { logs, tools } = useSelector(state => state.tools);

    const getToolName = (id) => tools.find(t => t.id === id)?.name || id;

    const formatTime = (isoString) => {
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="activity-panel glass-panel">
            <div className="activity-header">
                <div className="header-title">
                    <Activity size={18} />
                    <h2>Activity Log</h2>
                </div>
                <button
                    className="clear-btn"
                    onClick={() => dispatch(clearLogs())}
                    disabled={logs.length === 0}
                >
                    <Trash2 size={16} />
                </button>
            </div>

            <div className="log-list">
                {logs.length === 0 ? (
                    <div className="empty-logs">No recent activity</div>
                ) : (
                    logs.map(log => (
                        <div key={log.id} className="log-item">
                            <div className="log-icon">
                                {log.status === 'success' ? (
                                    <CheckCircle size={16} className="text-success" />
                                ) : (
                                    <XCircle size={16} className="text-danger" />
                                )}
                            </div>
                            <div className="log-content">
                                <div className="log-meta">
                                    <span className="log-tool">{getToolName(log.toolId)}</span>
                                    <span className="log-time">
                                        <Clock size={10} /> {formatTime(log.timestamp)}
                                    </span>
                                </div>
                                <div className="log-action">{log.action}</div>
                                <div className="log-details">{log.details}</div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
