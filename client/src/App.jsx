import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell';

// Lazy Load Pages
const StyleGuide = lazy(() => import('./pages/StyleGuide'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const JoinPage = lazy(() => import('./pages/JoinPage'));
const ToolsPage = lazy(() => import('./pages/ToolsPage')); // Real Page

// Placeholder Pages (Temporary)
const GroupsPage = () => <div className="p-4"><h1>Groups</h1><p>Coming Soon</p></div>;
const FilesPage = () => <div className="p-4"><h1>Files</h1><p>Coming Soon</p></div>;

function App() {
  return (
    <Suspense fallback={<div className="flex-center p-8">Loading...</div>}>
      <Routes>
        <Route path="/join/:token" element={<JoinPage />} /> {/* Standalone Route */}

        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/chat" replace />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/files" element={<FilesPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/settings" element={<StyleGuide />} />
          <Route path="/style-guide" element={<StyleGuide />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
