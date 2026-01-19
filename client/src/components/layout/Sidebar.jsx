import { NavLink } from 'react-router-dom';
import { Layout, Settings, FileText, Wrench } from 'lucide-react';
import SidebarSearch from '../sidebar/SidebarSearch';
import FolderTree from '../sidebar/FolderTree';
import './Sidebar.css';

export default function Sidebar() {
    return (
        <aside className="sidebar glass-panel">
            <div className="sidebar-header">
                <Layout className="logo-icon" />
                <span className="logo-text">Nexus</span>
            </div>

            <SidebarSearch />

            <div className="sidebar-content">
                <FolderTree />
            </div>

            <div className="sidebar-footer">
                <nav className="footer-nav">
                    <NavLink to="/files" className="footer-item">
                        <FileText size={18} />
                    </NavLink>
                    <NavLink to="/tools" className="footer-item">
                        <Wrench size={18} />
                    </NavLink>
                    <NavLink to="/settings" className="footer-item">
                        <Settings size={18} />
                    </NavLink>
                </nav>
            </div>
        </aside>
    );
}
