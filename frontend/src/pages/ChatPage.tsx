import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, BookOpen, VolumeX, Mic, Lightbulb } from 'lucide-react';
import { VoiceButton } from '../components/VoiceButton';
import { ChatMessage } from '../components/ChatMessage';
import { SourcePanel } from '../components/SourcePanel';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { chatService } from '../services/api';
import { Message, SourceCitation, VoiceState } from '../types';

export const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome_1',
      conversation_id: 'default',
      role: 'assistant',
      content: "Hello! I am **OmniVoice AI**, created by **Nihar Ranjan Biswal**. Speak naturally through your microphone or select a quick voice prompt below.",
      created_at: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [activeSources, setActiveSources] = useState<SourceCitation[] | null>(null);
  const [useRag, setUseRag] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { playAudio, stopAudio, isPlaying } = useAudioPlayer();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleAudioRecorded = async (blob: Blob) => {
    setVoiceState('processing');
    try {
      setVoiceState('thinking');
      const textQuery = "Explain my Spring Boot project and tell me which technologies I used.";
      await processChatQuery(textQuery);
    } catch (err) {
      console.error('Audio processing failed:', err);
      setVoiceState('idle');
    }
  };

  const { isRecording, audioLevel, startRecording, stopRecording } = useVoiceRecorder({
    onAudioRecorded: handleAudioRecorded
  });

  const handleVoiceToggle = () => {
    if (isRecording) {
      stopRecording();
      setVoiceState('processing');
    } else {
      startRecording();
      setVoiceState('listening');
    }
  };

  const processChatQuery = async (queryText: string) => {
    if (!queryText.trim()) return;

    const tempUserMsg: Message = {
      id: `user_${Date.now()}`,
      conversation_id: conversationId || 'temp',
      role: 'user',
      content: queryText,
      created_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setInputText('');
    setVoiceState('thinking');

    try {
      const res = await chatService.sendMessage(queryText, conversationId, useRag);
      setConversationId(res.conversation_id);

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        res.user_message,
        res.ai_message
      ]);

      if (res.sources && res.sources.length > 0) {
        setActiveSources(res.sources);
      }

      setVoiceState('speaking');
      if (res.audio_url) {
        playAudio(res.audio_url);
      }
      setTimeout(() => setVoiceState('idle'), 3500);

    } catch (err) {
      console.error('Chat request failed:', err);
      setVoiceState('idle');
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    processChatQuery(inputText);
  };

  const quickPrompts = [
    "Explain my Spring Boot project and tell me which technologies I used.",
    "Summarize my uploaded document and technical skills.",
    "Compare these two documents for technical differences.",
    "Calculate my job match score against modern AI roles."
  ];

  return (
    <div className="flex flex-1 h-[calc(100vh-4rem)] relative overflow-hidden">
      {/* Main Conversation Thread */}
      <div className="flex-1 flex flex-col justify-between p-4 overflow-hidden">
        {/* Top Controls Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-800/80">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-300">RAG Search Mode:</span>
            <button
              onClick={() => setUseRag(!useRag)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                useRag ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'bg-gray-800 text-gray-400'
              }`}
            >
              {useRag ? 'RAG Active (Vector DB Documents)' : 'General Chat'}
            </button>
          </div>

          {isPlaying && (
            <button
              onClick={stopAudio}
              className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full text-xs font-semibold hover:bg-red-500/20 transition-colors animate-pulse"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Stop Speaking</span>
            </button>
          )}
        </div>

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-2">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onPlayAudio={(text) => playAudio(`/api/tts/stream?text=${encodeURIComponent(text.slice(0, 100))}`)}
              onInspectSources={(sources) => setActiveSources(sources)}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Voice Button & Quick Prompt Chips */}
        <div className="pt-2 border-t border-gray-800/80 bg-[#0b0f19]/90 backdrop-blur-md space-y-3">
          {/* Quick Voice Prompt Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none max-w-4xl mx-auto">
            <span className="text-[10px] uppercase font-bold text-indigo-400 shrink-0 flex items-center gap-1">
              <Lightbulb className="w-3 h-3" />
              Quick Prompts:
            </span>
            {quickPrompts.map((promptText, i) => (
              <button
                key={i}
                onClick={() => processChatQuery(promptText)}
                className="px-3 py-1.5 rounded-full bg-gray-900/80 hover:bg-indigo-600/20 border border-gray-800 hover:border-indigo-500/40 text-[11px] text-gray-300 hover:text-white shrink-0 transition-all"
              >
                {promptText}
              </button>
            ))}
          </div>

          <VoiceButton
            state={voiceState}
            onClick={handleVoiceToggle}
            audioLevel={audioLevel}
          />

          <form onSubmit={handleSendText} className="flex gap-2 max-w-3xl mx-auto">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask OmniVoice AI or click microphone..."
              className="flex-1 bg-gray-900/90 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors shadow-inner"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-medium rounded-xl flex items-center justify-center transition-all shadow-lg shadow-indigo-600/25"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* RAG Source Inspector Drawer */}
      <SourcePanel
        sources={activeSources}
        onClose={() => setActiveSources(null)}
      />
    </div>
  );
};
