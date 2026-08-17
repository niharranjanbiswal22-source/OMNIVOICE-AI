import React, { useState, useEffect } from 'react';
import { Briefcase, CheckCircle2, XCircle, Sparkles, Award, ArrowRight } from 'lucide-react';
import { documentService } from '../services/api';
import { DocumentItem, JobMatchResponse } from '../types';

export const JobMatchPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobText, setJobText] = useState('');
  const [result, setResult] = useState<JobMatchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    documentService.getDocuments().then(setDocuments).catch(console.error);
  }, []);

  const handleAnalyze = async () => {
    if (!selectedResumeId || !jobText.trim()) return;
    setLoading(true);

    try {
      const res = await documentService.jobMatch(selectedResumeId, jobText);
      setResult(res);
    } catch (err) {
      console.error('Job match failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-indigo-400" />
          <span>AI Job Match & Skill Gap Analyzer</span>
        </h2>
        <p className="text-xs text-gray-400">
          Compare your uploaded resume against target job requirements using semantic vector embeddings & NLP keyword alignment.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Select Resume Document */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-gray-300">Select Uploaded Resume</label>
          <select
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="">-- Choose Resume Document --</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        {/* Target Job Description Text */}
        <div className="space-y-2 md:col-span-2">
          <label className="block text-xs font-semibold text-gray-300">Target Job Description Text</label>
          <textarea
            rows={5}
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            placeholder="Paste technical requirements, qualifications, and role description here..."
            className="w-full bg-gray-900 border border-gray-800 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading || !selectedResumeId || !jobText.trim()}
        className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
      >
        <span>{loading ? 'Analyzing Semantic Alignment...' : 'Calculate Job Match Score'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      {/* Match Results Dashboard */}
      {result && (
        <div className="p-6 rounded-3xl glass-panel border border-indigo-500/30 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Semantic Compatibility Analysis</h3>
              <p className="text-xs text-gray-400">{result.experience_match_summary}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-extrabold text-indigo-400">{result.overall_score}%</div>
              <span className="text-[10px] uppercase font-bold text-gray-400">Overall Match</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Matching Skills */}
            <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Matching Technical Skills ({result.technical_skills_match.length})</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {result.technical_skills_match.map((skill, i) => (
                  <span key={i} className="px-2.5 py-1 text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-lg capitalize">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
              <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <XCircle className="w-4 h-4" />
                <span>Missing Skill Gaps ({result.missing_skills.length})</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {result.missing_skills.map((skill, i) => (
                  <span key={i} className="px-2.5 py-1 text-xs bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-lg capitalize">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Resume Tailoring Recommendations</span>
            </h4>
            <ul className="space-y-1 text-xs text-gray-300 list-disc list-inside bg-gray-950/60 p-4 rounded-xl border border-gray-900">
              {result.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
