export type VoiceState = 'idle' | 'listening' | 'processing' | 'thinking' | 'speaking';

export interface User {
  id: string;
  name: string;
  email: string;
  created_at?: string;
}


export interface SourceCitation {
  document_id: string;
  document_name: string;
  page_number: number;
  chunk_id: string;
  snippet: string;
  score: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  audio_path?: string;
  sources?: SourceCitation[];
  intent?: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages?: Message[];
}

export interface DocumentItem {
  id: string;
  name: string;
  file_type: string;
  file_size: number;
  status: 'processing' | 'processed' | 'error';
  created_at: string;
}

export interface JobMatchResponse {
  overall_score: number;
  technical_skills_match: string[];
  missing_skills: string[];
  experience_match_summary: string;
  recommendations: string[];
}

export interface CompareResponse {
  document_1_name: string;
  document_2_name: string;
  matching_topics: string[];
  differences: string[];
  technologies: string[];
  summary_comparison: string;
}

export interface AnalyticsMetrics {
  stt_latency_ms: number;
  nlp_latency_ms: number;
  embedding_latency_ms: number;
  vector_search_latency_ms: number;
  llm_latency_ms: number;
  tts_latency_ms: number;
  total_response_latency_ms: number;
  retrieved_chunks_count: number;
  total_documents: number;
  total_conversations: number;
}
