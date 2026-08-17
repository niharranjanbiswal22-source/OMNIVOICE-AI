import React from 'react';
import { X, FileText, ExternalLink, Award } from 'lucide-react';
import { SourceCitation } from '../types';

interface SourcePanelProps {
  sources: SourceCitation[] | null;
  onClose: () => void;
}

export const SourcePanel: React.FC<SourcePanelProps> = ({ sources, onClose }) => {
  if (!sources) return null;

  return (
    <aside className="w-80 border-l border-gray-800 glass-panel flex flex-col p-4 z-10 h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-between pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
          <FileText className="w-4 h-4" />
          <span>Retrieved Document Context</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-gray-400 hover:text-white rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pt-4">
        {sources.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-8">No document chunks referenced.</p>
        ) : (
          sources.map((source, idx) => (
            <div key={idx} className="p-3.5 rounded-xl glass-card border border-gray-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white truncate max-w-[170px]" title={source.document_name}>
                  {source.document_name}
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                  <Award className="w-2.5 h-2.5" />
                  {Math.round(source.score * 100)}% Match
                </span>
              </div>

              <div className="text-[11px] text-gray-400">
                Page {source.page_number} • Chunk {source.chunk_id}
              </div>

              <p className="text-xs text-gray-300 bg-gray-950/60 p-2.5 rounded-lg border border-gray-900 leading-normal italic">
                "{source.snippet}"
              </p>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};
