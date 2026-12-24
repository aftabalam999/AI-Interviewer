/**
 * services/admin.service.js
 *
 * All admin API calls use the dedicated adminAxios instance (lib/adminAxios.js)
 * which reads the admin token from 'ai-admin-auth' localStorage — completely
 * separate from the regular user api instance.
 */

import adminApi from '@/lib/adminAxios';
import { openResumeFile } from '@/lib/openResumeFile';

// ── Stats ──────────────────────────────────────────────────────────
export const getAdminStats = () =>
  adminApi.get('/admin/stats').then((r) => r.data.data);

// ── Users ──────────────────────────────────────────────────────────
export const getAdminUsers = (params) =>
  adminApi.get('/admin/users', { params }).then((r) => r.data.data);

export const getAdminUser = (id) =>
  adminApi.get(`/admin/users/${id}`).then((r) => r.data.data);

export const updateAdminUser = (id, payload) =>
  adminApi.patch(`/admin/users/${id}`, payload).then((r) => r.data.user);

export const deleteAdminUser = (id) =>
  adminApi.delete(`/admin/users/${id}`).then((r) => r.data);

export const bulkAdminUsersAction = (action, userIds) =>
  adminApi.post('/admin/users/bulk', { action, userIds }).then((r) => r.data);

// ── Interviews ─────────────────────────────────────────────────────
export const getAdminInterviews = (params) =>
  adminApi.get('/admin/interviews', { params }).then((r) => r.data.data);

export const deleteAdminInterview = (id) =>
  adminApi.delete(`/admin/interviews/${id}`).then((r) => r.data);

// ── Sessions ───────────────────────────────────────────────────────
export const getAdminSessions = (params) =>
  adminApi.get('/admin/sessions', { params }).then((r) => r.data.data);

export const deleteAdminSession = (id) =>
  adminApi.delete(`/admin/sessions/${id}`).then((r) => r.data);

// ── Resumes ────────────────────────────────────────────────────────
export const getAdminResumes = (params) =>
  adminApi.get('/admin/resumes', { params }).then((r) => r.data.data);

export const openAdminResume = ({ _id, originalName }) =>
  openResumeFile(adminApi, `/admin/resumes/${_id}/file`, originalName);

export const deleteAdminResume = (id) =>
  adminApi.delete(`/admin/resumes/${id}`).then((r) => r.data);

// ── Prompts ────────────────────────────────────────────────────────
export const getAdminPrompts = () =>
  adminApi.get('/admin/prompts').then((r) => r.data.data);

export const getAdminPrompt = (id) =>
  adminApi.get(`/admin/prompts/${id}`).then((r) => r.data.prompt);

export const updateAdminPrompt = (id, payload) =>
  adminApi.patch(`/admin/prompts/${id}`, payload).then((r) => r.data.prompt);

export const restoreAdminPromptVersion = (id, targetVersion) =>
  adminApi.post(`/admin/prompts/${id}/restore`, { targetVersion }).then((r) => r.data);

// ── Analytics ──────────────────────────────────────────────────────
export const getAdminAnalytics = (params) =>
  adminApi.get('/admin/analytics/stats', { params }).then((r) => r.data);

// ── Logs ───────────────────────────────────────────────────────────
export const getAdminLogs = (params) =>
  adminApi.get('/admin/logs', { params }).then((r) => r.data.data);
