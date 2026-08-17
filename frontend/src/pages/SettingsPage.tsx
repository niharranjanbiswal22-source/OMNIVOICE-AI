import React, { useState } from 'react';
import { Settings, Save, Sliders, Volume2, Cpu, Globe } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [language, setLanguage] = useState('English');
  const [voice, setVoice] = useState('af_bella');
  const [speed, setSpeed] = useState(1.0);
  const [llmModel, setLlmModel] = useState('qwen2.5:7b');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" />
          <span>User Preferences & AI Model Settings</span>
        </h2>
        <p className="text-xs text-gray-400">Configure speech recognition language, TTS voice profiles, and active LLM models.</p>
      </div>

      <form onSubmit={handleSave} className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span>Primary Language</span>
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिंदी)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-indigo-400" />
              <span>Text-to-Speech (TTS) Voice Profile</span>
            </label>
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="af_bella">Bella (Female Natural Voice)</option>
              <option value="am_adam">Adam (Male Natural Voice)</option>
              <option value="bf_emma">Emma (British Accent Voice)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <span>Speech Speed Rate: {speed}x</span>
            </label>
            <input
              type="range"
              min="0.75"
              max="1.5"
              step="0.05"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>LLM Engine Provider Model</span>
            </label>
            <select
              value={llmModel}
              onChange={(e) => setLlmModel(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="qwen2.5:7b">Qwen 2.5 (7B Local Ollama Model)</option>
              <option value="llama3.2:3b">Llama 3.2 (3B Local Ollama Model)</option>
              <option value="gpt-4o-mini">OpenAI GPT-4o Mini (External Provider)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{saved ? 'Preferences Saved!' : 'Save Preferences'}</span>
        </button>
      </form>
    </div>
  );
};
