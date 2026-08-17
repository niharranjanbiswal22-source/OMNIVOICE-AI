import React from 'react';
import { 
  MessageSquare, FileText, Briefcase, GitCompare, 
  BarChart2, Settings, PlusCircle, Award, Code 
} from 'lucide-react';

export type TabType = 'chat' | 'documents' | 'job-match' | 'compare' | 'analytics' | 'settings';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onNewChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onNewChat }) => {
  const navItems = [
    { id: 'chat', label: 'Conversations', icon: MessageSquare },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'job-match', label: 'Job Match Analyzer', icon: Briefcase },
    { id: 'compare', label: 'Compare Files', icon: GitCompare },
    { id: 'analytics', label: 'Performance Latency', icon: BarChart2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 border-r border-gray-800 glass-panel flex flex-col justify-between p-4 hidden md:flex h-[calc(100vh-4rem)] overflow-y-auto">
      <div className="space-y-6">
        <button
          onClick={onNewChat}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Voice Session</span>
        </button>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-gray-800">
        {/* Creator Hero Spotlight Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/70 to-purple-950/70 border border-indigo-500/30 space-y-2 relative overflow-hidden">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-indigo-500 to-violet-400">
                <img
                  src="/developer.jpg"
                  alt="Nihar Ranjan Biswal"
                  className="w-full h-full rounded-full object-cover border border-gray-950"
                />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-gray-950 animate-pulse" />
            </div>

            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-white truncate flex items-center gap-1">
                <span>Nihar Ranjan Biswal</span>
                <Award className="w-3 h-3 text-amber-400 shrink-0" />
              </h4>
              <p className="text-[10px] text-indigo-300 truncate">Lead AI Engineer</p>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 leading-tight">
            Designed & Developed OmniVoice AI Architecture
          </p>
        </div>

        <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 text-[11px] text-gray-400 space-y-1">
          <div className="flex items-center justify-between text-gray-300 font-semibold text-xs">
            <span>Engine Status</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <p>VAD: Silero Active</p>
          <p>STT: Faster-Whisper</p>
          <p>RAG: FAISS + SentenceTransformers</p>
        </div>
      </div>
    </aside>
  );
};
