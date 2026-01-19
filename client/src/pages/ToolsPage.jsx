import { useSelector } from 'react-redux';
import ToolCard from '../components/tools/ToolCard';
import ActivityLog from '../components/tools/ActivityLog';
import './ToolsPage.css';

export default function ToolsPage() {
    const { tools } = useSelector(state => state.tools);

    return (
        <div className="tools-page">
            <div className="tools-grid-section">
                <header className="page-header">
                    <h1>Tool Integrations</h1>
                    <p>Manage external capabilities and permissions for the agent.</p>
                </header>

                <div className="tools-grid">
                    {tools.map(tool => (
                        <ToolCard key={tool.id} tool={tool} />
                    ))}
                </div>
            </div>

            <div className="activity-sidebar-section">
                <ActivityLog />
            </div>
        </div>
    );
}
