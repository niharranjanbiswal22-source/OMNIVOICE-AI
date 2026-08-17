import React, { useState, useEffect } from 'react';
import { Upload, FileText, Trash2, Sparkles, File, Loader2 } from 'lucide-react';
import { documentService } from '../services/api';
import { DocumentItem } from '../types';

export const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState<{ name: string; text: string } | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const docs = await documentService.getDocuments();
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      await documentService.uploadDocument(files[0]);
      await loadDocuments();
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await documentService.deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleSummarize = async (doc: DocumentItem) => {
    setLoadingSummary(true);
    try {
      const res = await documentService.summarizeDocument(doc.id);
      setSummary({ name: doc.name, text: res.summary });
    } catch (err) {
      console.error('Summarize failed:', err);
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Document Intelligence Workspace</h2>
          <p className="text-xs text-gray-400">Upload PDF, DOCX, TXT, or Markdown for automatic chunking & vector indexing</p>
        </div>

        <label className="cursor-pointer px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{uploading ? 'Processing & Vectorizing...' : 'Upload Document'}</span>
          <input
            type="file"
            accept=".pdf,.docx,.doc,.txt,.md"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Document List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {documents.map((doc) => (
          <div key={doc.id} className="p-4 rounded-2xl glass-card border border-gray-800 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white truncate max-w-[200px]" title={doc.name}>
                    {doc.name}
                  </h3>
                  <span className="text-[11px] text-gray-400">
                    {(doc.file_size / 1024).toFixed(1)} KB • {doc.file_type.toUpperCase()}
                  </span>
                </div>
              </div>

              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md uppercase border ${
                doc.status === 'processed' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}>
                {doc.status}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-800/60">
              <button
                onClick={() => handleSummarize(doc)}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Summarize Document</span>
              </button>

              <button
                onClick={() => handleDelete(doc.id)}
                className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg transition-colors"
                title="Delete document and purge vector index"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summarization Modal / Card */}
      {summary && (
        <div className="p-6 rounded-2xl glass-panel border border-indigo-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Executive Summary: {summary.name}</span>
            </h3>
            <button onClick={() => setSummary(null)} className="text-xs text-gray-400 hover:text-white">
              Close
            </button>
          </div>
          <p className="text-sm text-gray-200 leading-relaxed bg-gray-950/60 p-4 rounded-xl border border-gray-900">
            {summary.text}
          </p>
        </div>
      )}
    </div>
  );
};
