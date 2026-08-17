import React, { useState } from 'react';
import { Mic, Sparkles, Cpu, LogOut, User as UserIcon, Award, Github, Linkedin, Code } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const [showDevModal, setShowDevModal] = useState(false);

  return (
    <>
      <header className="h-16 border-b border-gray-800 glass-panel px-6 flex items-center justify-between z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Mic className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-wide">OMNIVOICE AI</h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                v1.0 Multimodal
              </span>
            </div>
            <p className="text-xs text-gray-400">Speech • RAG • LLM • Document Intelligence</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Developer Hero Badge */}
          <button
            onClick={() => setShowDevModal(true)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-950/80 to-purple-950/80 hover:from-indigo-900/90 hover:to-purple-900/90 border border-indigo-500/30 transition-all shadow-md hover:shadow-indigo-500/20"
            title="View Developer Spotlight"
          >
            <div className="relative">
              <img
                src="/developer.jpg"
                alt="Nihar Ranjan Biswal"
                className="w-7 h-7 rounded-full object-cover border border-indigo-400 shadow-sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-gray-900 animate-pulse" />
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-white flex items-center gap-1">
                <span>Nihar Ranjan Biswal</span>
                <Award className="w-3 h-3 text-amber-400" />
              </div>
              <span className="text-[10px] font-medium text-indigo-300">Creator & Lead AI Engineer</span>
            </div>
          </button>

          {/* Model Indicator */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-900/60 border border-gray-800 text-xs text-gray-300">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Model: <strong className="text-white">qwen2.5:7b</strong></span>
          </div>

          {user ? (
            <div className="flex items-center gap-3 pl-3 border-l border-gray-800">
              <button
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800/60 rounded-lg transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : null}
        </div>
      </header>

      {/* Developer Spotlight Modal */}
      {showDevModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 glass-panel rounded-3xl border border-indigo-500/40 shadow-2xl space-y-6 relative overflow-hidden animate-in fade-in zoom-in-95">
            {/* Background Glow */}
            <div className="absolute -top-12 -left-12 w-40 h-40 bg-indigo-600/30 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-purple-600/30 rounded-full blur-3xl" />

            <div className="relative text-center space-y-3">
              {/* Circular Hero Avatar */}
              <div className="relative w-28 h-28 mx-auto">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 animate-spin p-1 opacity-80" />
                <img
                  src="/developer.jpg"
                  alt="Nihar Ranjan Biswal"
                  className="w-full h-full rounded-full object-cover p-1.5 bg-gray-950 relative z-10 shadow-2xl"
                />
                <span className="absolute bottom-1 right-1 z-20 px-2 py-0.5 text-[9px] font-bold bg-emerald-500 text-gray-950 rounded-full shadow-lg border border-emerald-300">
                  ACTIVE
                </span>
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-white tracking-tight">Nihar Ranjan Biswal</h2>
                <p className="text-xs font-semibold text-indigo-400 flex items-center justify-center gap-1 mt-0.5">
                  <Code className="w-3.5 h-3.5" />
                  <span>Creator & Lead AI Engineer</span>
                </p>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed bg-gray-950/60 p-3.5 rounded-2xl border border-gray-800">
                Architect of <strong>OmniVoice AI</strong> — specializing in Real-Time Speech Recognition (STT), Silero VAD, NLP Intent Classification, RAG Context Retrieval, Vector Search, and Multimodal LLMs.
              </p>

              <div className="flex flex-wrap gap-1.5 justify-center pt-1">
                <span className="px-2.5 py-1 text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 rounded-full">FastAPI & Python</span>
                <span className="px-2.5 py-1 text-[10px] font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30 rounded-full">React & TypeScript</span>
                <span className="px-2.5 py-1 text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-full">FAISS & SentenceTransformers</span>
                <span className="px-2.5 py-1 text-[10px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full">Ollama & Whisper</span>
              </div>
            </div>

            <button
              onClick={() => setShowDevModal(false)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-all shadow-lg shadow-indigo-600/30"
            >
              Close Spotlight
            </button>
          </div>
        </div>
      )}
    </>
  );
};
