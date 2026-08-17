import React from 'react';
import { Mic, MicOff, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { VoiceState } from '../types';

interface VoiceButtonProps {
  state: VoiceState;
  onClick: () => void;
  audioLevel?: number;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({ state, onClick, audioLevel = 0 }) => {
  const getStatusLabel = () => {
    switch (state) {
      case 'listening':
        return 'Listening... Speak naturally';
      case 'processing':
        return 'Understanding & Transcribing...';
      case 'thinking':
        return 'Searching Documents & Generating...';
      case 'speaking':
        return 'OmniVoice Speaking...';
      default:
        return 'Tap to Speak';
    }
  };

  const getButtonStyle = () => {
    switch (state) {
      case 'listening':
        return 'bg-gradient-to-r from-emerald-500 to-teal-600 shadow-[0_0_40px_rgba(16,185,129,0.7)] animate-pulse';
      case 'processing':
        return 'bg-gradient-to-r from-amber-500 to-orange-600 shadow-[0_0_35px_rgba(245,158,11,0.6)]';
      case 'thinking':
        return 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-[0_0_35px_rgba(147,51,234,0.6)]';
      case 'speaking':
        return 'bg-gradient-to-r from-indigo-500 to-blue-600 shadow-[0_0_40px_rgba(99,102,241,0.8)]';
      default:
        return 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-600/30';
    }
  };

  const renderIcon = () => {
    switch (state) {
      case 'listening':
        return <Mic className="w-8 h-8 text-white scale-110 transition-transform" />;
      case 'processing':
      case 'thinking':
        return <Loader2 className="w-8 h-8 text-white animate-spin" />;
      case 'speaking':
        return <Volume2 className="w-8 h-8 text-white animate-bounce" />;
      default:
        return <Mic className="w-8 h-8 text-white" />;
    }
  };

  // Dynamic scale ring based on Audio Level during listening
  const ringScale = state === 'listening' ? 1 + Math.min(audioLevel * 1.5, 0.6) : 1;

  return (
    <div className="flex flex-col items-center gap-3 my-4">
      <div className="relative flex items-center justify-center">
        {/* Ripple outer aura */}
        {state === 'listening' && (
          <div 
            className="absolute inset-0 rounded-full bg-emerald-500/30 transition-transform duration-75"
            style={{ transform: `scale(${ringScale * 1.3})` }}
          />
        )}

        <button
          onClick={onClick}
          style={{ transform: `scale(${ringScale})` }}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-95 ${getButtonStyle()}`}
        >
          {renderIcon()}
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold text-gray-300 bg-gray-900/80 px-4 py-1.5 rounded-full border border-gray-800 shadow-inner">
        {state !== 'idle' && <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" />}
        <span>{getStatusLabel()}</span>
      </div>
    </div>
  );
};
