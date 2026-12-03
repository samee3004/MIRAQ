import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import { Login, Signup, Forgot, Reset } from './pages/AuthPages.jsx';
import Explore from './pages/Explore.jsx';
import Settings from './pages/Settings.jsx';
import AppShell from './components/AppShell.jsx';
import ChatWorkspace from './components/ChatWorkspace.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<Forgot />} />
      <Route path="/reset-password" element={<Reset />} />
      <Route path="/app" element={<AppShell />}>
        <Route path="explore" element={<Explore />} />
        <Route path="settings" element={<Settings />} />
        {/* One element for /app and /app/c/:id so state survives the first message creating a conversation */}
        <Route path="*" element={<ChatWorkspace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
