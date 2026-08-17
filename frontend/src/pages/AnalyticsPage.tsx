import React, { useState, useEffect } from 'react';
import { BarChart2, Zap, Clock, Cpu, FileText, MessageSquare } from 'lucide-react';
import { analyticsService } from '../services/api';
import { AnalyticsMetrics } from '../types';

export const AnalyticsPage: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);

  useEffect(() => {
    analyticsService.getMetrics().then(setMetrics).catch(console.error);
  }, []);

  if (!metrics) return <div className="p-6 text-xs text-gray-400">Loading performance benchmarks...</div>;

  const latencyItems = [
    { label: 'Speech Recognition (STT)', value: `${metrics.stt_latency_ms} ms`, color: 'bg-emerald-500' },
    { label: 'NLP Intent & Query Rewriting', value: `${metrics.nlp_latency_ms} ms`, color: 'bg-blue-500' },
    { label: 'Embedding Vector Generation', value: `${metrics.embedding_latency_ms} ms`, color: 'bg-indigo-500' },
    { label: 'FAISS Vector Search Retrieval', value: `${metrics.vector_search_latency_ms} ms`, color: 'bg-purple-500' },
    { label: 'LLM Generation (Ollama)', value: `${metrics.llm_latency_ms} ms`, color: 'bg-violet-500' },
    { label: 'TTS Audio Synthesis', value: `${metrics.tts_latency_ms} ms`, color: 'bg-teal-500' },
  ];

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-indigo-400" />
          <span>AI Pipeline Performance & Latency Monitor</span>
        </h2>
        <p className="text-xs text-gray-400">Real-time latency breakdown across STT, NLP, RAG, LLM, and TTS inference stages.</p>
      </div>

      {/* Latency Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl glass-card border border-gray-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Total End-to-End Latency</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-indigo-400">{metrics.total_response_latency_ms} ms</div>
          <span className="text-[10px] text-emerald-400">Sub-second streaming</span>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-gray-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Indexed Documents</span>
            <FileText className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white">{metrics.total_documents}</div>
          <span className="text-[10px] text-gray-400">FAISS Isolated Store</span>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-gray-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Active Conversations</span>
            <MessageSquare className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">{metrics.total_conversations}</div>
          <span className="text-[10px] text-gray-400">PostgreSQL Memory</span>
        </div>
      </div>

      {/* Latency Pipeline Visual Breakdown */}
      <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Pipeline Execution Stage Breakdown</h3>
        <div className="space-y-3">
          {latencyItems.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs text-gray-300">
                <span>{item.label}</span>
                <span className="font-mono font-semibold">{item.value}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-gray-900 overflow-hidden">
                <div 
                  className={`h-full ${item.color} rounded-full transition-all duration-500`}
                  style={{ width: `${Math.min((parseFloat(item.value) / metrics.total_response_latency_ms) * 100, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
