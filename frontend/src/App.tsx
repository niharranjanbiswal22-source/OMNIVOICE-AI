import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { AuthPage } from './pages/AuthPage';
import { ChatPage } from './pages/ChatPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { JobMatchPage } from './pages/JobMatchPage';
import { ComparePage } from './pages/ComparePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { authService } from './services/api';
import { User } from './types';

const queryClient = new QueryClient();

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('chat');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('omnivoice_token');
    if (token) {
      authService.getMe()
        .then((userData) => setUser(userData))
        .catch(() => localStorage.removeItem('omnivoice_token'))
        .finally(() => setLoading(false));
    } else {
      // Default demo guest user for quick demonstration
      setUser({
        id: 'demo_user_1',
        name: 'AI Engineer Demo',
        email: 'demo@omnivoice.ai'
      });
      setLoading(false);
    }
  }, []);

  const handleAuthSuccess = (userData: User, token: string) => {
    localStorage.setItem('omnivoice_token', token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('omnivoice_token');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center text-xs text-gray-400">
        Initializing OmniVoice AI Engine...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-[#0b0f19] text-gray-100 flex flex-col overflow-hidden">
        <Navbar user={user} onLogout={handleLogout} />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onNewChat={() => setActiveTab('chat')}
          />
          <main className="flex-1 flex flex-col bg-[#0b0f19]/90 overflow-hidden">
            {activeTab === 'chat' && <ChatPage />}
            {activeTab === 'documents' && <DocumentsPage />}
            {activeTab === 'job-match' && <JobMatchPage />}
            {activeTab === 'compare' && <ComparePage />}
            {activeTab === 'analytics' && <AnalyticsPage />}
            {activeTab === 'settings' && <SettingsPage />}
          </main>
        </div>
      </div>
    </QueryClientProvider>
  );
};

export default App;
