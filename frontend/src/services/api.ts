import axios from 'axios';
import { 
  Conversation, Message, DocumentItem, 
  JobMatchResponse, CompareResponse, AnalyticsMetrics 
} from '../types';

const BACKEND_URL = import.meta.env.VITE_API_URL || '';
const API_BASE = BACKEND_URL ? `${BACKEND_URL.replace(/\/$/, '')}/api` : '/api';

export const api = axios.create({
  baseURL: API_BASE,
});


api.interceptors.request.use((config) => {
  const token = localStorage.getItem('omnivoice_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
  register: async (name: string, email: string, password: string) => {
    const res = await api.post('/auth/register', { name, email, password });
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  }
};

export const chatService = {
  sendMessage: async (message: string, conversation_id?: string, use_rag: boolean = true) => {
    const res = await api.post('/chat', { message, conversation_id, use_rag });
    return res.data;
  },
  getConversations: async (): Promise<Conversation[]> => {
    const res = await api.get('/conversations');
    return res.data;
  },
  getConversation: async (id: string): Promise<Conversation> => {
    const res = await api.get(`/conversations/${id}`);
    return res.data;
  },
  deleteConversation: async (id: string) => {
    const res = await api.delete(`/conversations/${id}`);
    return res.data;
  }
};

export const documentService = {
  uploadDocument: async (file: File): Promise<DocumentItem> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-bytes' }
    });
    return res.data;
  },
  getDocuments: async (): Promise<DocumentItem[]> => {
    const res = await api.get('/documents');
    return res.data;
  },
  deleteDocument: async (id: string) => {
    const res = await api.delete(`/documents/${id}`);
    return res.data;
  },
  summarizeDocument: async (id: string) => {
    const res = await api.post(`/summarize?document_id=${id}`);
    return res.data;
  },
  compareDocuments: async (doc1_id: string, doc2_id: string): Promise<CompareResponse> => {
    const res = await api.post('/documents/compare', {
      document_id_1: doc1_id,
      document_id_2: doc2_id
    });
    return res.data;
  },
  jobMatch: async (resume_doc_id: string, job_text?: string, job_doc_id?: string): Promise<JobMatchResponse> => {
    const res = await api.post('/documents/job-match', {
      resume_document_id: resume_doc_id,
      job_description_text: job_text,
      job_document_id: job_doc_id
    });
    return res.data;
  }
};

export const analyticsService = {
  getMetrics: async (): Promise<AnalyticsMetrics> => {
    const res = await api.get('/analytics/metrics');
    return res.data;
  }
};
