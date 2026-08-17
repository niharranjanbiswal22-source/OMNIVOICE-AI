import React from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Bot, Volume2, BookOpen, Tag } from 'lucide-react';
import { Message, SourceCitation } from '../types';

interface ChatMessageProps {
  message: Message;
  onPlayAudio?: (text: string) => void;
  onInspectSources?: (sources: SourceCitation[]) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onPlayAudio,
  onInspectSources
}) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-4 p-4 rounded-2xl transition-all ${
      isUser ? 'bg-indigo-950/20 border border-indigo-500/10 ml-auto max-w-[85%]' : 'glass-card border border-gray-800 mr-auto max-w-[90%]'
    }`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
        isUser 
          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
          : 'bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/30'
      }`}>
        {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </div>

      <div className="flex-1 space-y-2 overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-300">
              {isUser ? 'You' : 'OmniVoice AI'}
            </span>
            {message.intent && (
              <span className="px-2 py-0.5 text-[10px] uppercase font-semibold bg-gray-800 text-indigo-400 rounded-md border border-gray-700 flex items-center gap-1">
                <Tag className="w-2.5 h-2.5" />
                {message.intent.replace('_', ' ')}
              </span>
            )}
          </div>

          {!isUser && onPlayAudio && (
            <button
              onClick={() => onPlayAudio(message.content)}
              className="p-1.5 text-gray-400 hover:text-indigo-400 hover:bg-gray-800 rounded-lg transition-colors"
              title="Read Response Aloud"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="prose prose-invert prose-sm max-w-none text-gray-200 leading-relaxed">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>

        {/* Source Citations Drawer Button */}
        {message.sources && message.sources.length > 0 && (
          <div className="pt-2">
            <button
              onClick={() => onInspectSources && onInspectSources(message.sources!)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 text-xs font-medium border border-indigo-500/30 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{message.sources.length} Verified Document Sources</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
