import React, { useState, useEffect } from 'react';
import { GitCompare, FileText, ArrowRight, Layers } from 'lucide-react';
import { documentService } from '../services/api';
import { DocumentItem, CompareResponse } from '../types';

export const ComparePage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [doc1Id, setDoc1Id] = useState('');
  const [doc2Id, setDoc2Id] = useState('');
  const [result, setResult] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    documentService.getDocuments().then(setDocuments).catch(console.error);
  }, []);

  const handleCompare = async () => {
    if (!doc1Id || !doc2Id || doc1Id === doc2Id) return;
    setLoading(true);

    try {
      const res = await documentService.compareDocuments(doc1Id, doc2Id);
      setResult(res);
    } catch (err) {
      console.error('Comparison failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-indigo-400" />
          <span>Multi-Document Comparison Studio</span>
        </h2>
        <p className="text-xs text-gray-400">Compare topics, differences, and technology overlaps across two uploaded documents.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">First Document</label>
          <select
            value={doc1Id}
            onChange={(e) => setDoc1Id(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="">-- Choose Document 1 --</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">Second Document</label>
          <select
            value={doc2Id}
            onChange={(e) => setDoc2Id(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="">-- Choose Document 2 --</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={handleCompare}
        disabled={loading || !doc1Id || !doc2Id || doc1Id === doc2Id}
        className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
      >
        <span>{loading ? 'Comparing Documents...' : 'Compare Documents'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      {result && (
        <div className="p-6 rounded-3xl glass-panel border border-indigo-500/30 space-y-4">
          <h3 className="text-base font-bold text-white">Comparative Overview</h3>
          <p className="text-xs text-gray-300 bg-gray-950/60 p-4 rounded-xl border border-gray-900 leading-relaxed">
            {result.summary_comparison}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-indigo-400">Common Shared Themes</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.matching_topics.map((t, i) => (
                  <span key={i} className="px-2.5 py-1 text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-lg">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-purple-400">Key Divergences & Differences</h4>
              <ul className="text-xs text-gray-300 list-disc list-inside space-y-1">
                {result.differences.map((diff, i) => (
                  <li key={i}>{diff}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
