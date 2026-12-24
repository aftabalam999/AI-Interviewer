import api from '@/lib/axios';
import { openResumeFile } from '@/lib/openResumeFile';

// AI calls regularly take longer than the default 30s timeout
const AI_TIMEOUT = { timeout: 120_000 };

// ── User ───────────────────────────────────────────────────────────
export const userAPI = {
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/users/profile', data),
  getDashboard: () => api.get('/users/dashboard'),
};

// ── Resume ─────────────────────────────────────────────────────────
export const resumeAPI = {
  openFile: ({ _id, originalName }) => openResumeFile(api, `/resumes/${_id}/file`, originalName),
  upload: (formData) =>
    api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...AI_TIMEOUT,
    }),
  getAll: () => api.get('/resumes'),
  delete: (id) => api.delete(`/resumes/${id}`),
  setDefault: (id) => api.patch(`/resumes/${id}/default`),
  parse: (id, jobDescription = '') =>
    api.post(`/resumes/${id}/parse`, { jobDescription }, AI_TIMEOUT),
};

// ── Resume builder ─────────────────────────────────────────────────
export const builtResumeAPI = {
  getAll: () => api.get('/resume-builder'),
  getById: (id) => api.get(`/resume-builder/${id}`),
  create: (data) => api.post('/resume-builder', data, AI_TIMEOUT),
  update: (id, data) => api.put(`/resume-builder/${id}`, data),
  delete: (id) => api.delete(`/resume-builder/${id}`),
};

// ── Portfolio ──────────────────────────────────────────────────────
export const portfolioAPI = {
  getPublic: (slug) => api.get(`/portfolios/public/${encodeURIComponent(slug)}`),
  getAll: () => api.get('/portfolios'),
  getById: (id) => api.get(`/portfolios/${id}`),
  create: (source) => api.post('/portfolios', source, AI_TIMEOUT),
  update: (id, data) => api.put(`/portfolios/${id}`, data),
  delete: (id) => api.delete(`/portfolios/${id}`),
};

// ── Job match ──────────────────────────────────────────────────────
export const jobMatchAPI = {
  getAll: () => api.get('/job-matches'),
  getById: (id) => api.get(`/job-matches/${id}`),
  create: (data) => api.post('/job-matches', data, AI_TIMEOUT),
  createCoverLetter: (id) => api.post(`/job-matches/${id}/cover-letter`, {}, AI_TIMEOUT),
  updateCoverLetter: (id, coverLetter) => api.put(`/job-matches/${id}/cover-letter`, { coverLetter }),
  delete: (id) => api.delete(`/job-matches/${id}`),
};

// ── Interview ──────────────────────────────────────────────────────
export const interviewAPI = {
  create: (data) => api.post('/interviews', data),
  generateQuestions: (id) => api.post(`/interviews/${id}/generate`, {}, AI_TIMEOUT),
  getAll: (params) => api.get('/interviews', { params }),
  getById: (id) => api.get(`/interviews/${id}`),
  delete: (id) => api.delete(`/interviews/${id}`),
};

// ── Session ────────────────────────────────────────────────────────
export const sessionAPI = {
  start: (interviewId) => api.post('/sessions/start', { interviewId }),
  submitAnswer: (sessionId, data) => api.post(`/sessions/${sessionId}/answer`, data),
  complete: (sessionId) => api.post(`/sessions/${sessionId}/complete`, {}, AI_TIMEOUT),
  getAll: (params) => api.get('/sessions', { params }),
  getById: (id) => api.get(`/sessions/${id}`),
};
