/**
 * App.jsx — Route definitions only
 *
 * No UI, no components — just routing structure.
 * Auth state comes from Zustand (authStore) via useAuth().
 *
 * Route categories:
 *  - Public      → accessible to everyone
 *  - GuestOnly   → redirect to /dashboard if already logged in
 *  - Protected   → redirect to /login if not authenticated
 *  - AdminOnly   → redirect to /dashboard if not admin
 */

import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks';
import { useAdminAuth } from '@/context';

import ErrorBoundary from '@/components/ErrorBoundary';
import SuspenseLoader from '@/components/admin/SuspenseLoader';

// ─── Layouts ─────────────────────────────────────────────────────
import AuthLayout      from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import AdminLayout     from '@/layouts/AdminLayout';

// ─── Pages ───────────────────────────────────────────────────────
import LandingPage          from '@/pages/LandingPage';
import LoginPage            from '@/pages/auth/LoginPage';
import RegisterPage         from '@/pages/auth/RegisterPage';
import AuthCallbackPage     from '@/pages/auth/AuthCallbackPage';

// Loaded when they are opened, so the first visit stays fast
const NewInterviewPage     = lazy(() => import('@/pages/interview/NewInterviewPage'));
const InterviewListPage    = lazy(() => import('@/pages/interview/InterviewListPage'));
const InterviewSessionPage = lazy(() => import('@/pages/interview/InterviewSessionPage'));
const SessionResultPage    = lazy(() => import('@/pages/interview/SessionResultPage'));
const SessionHistoryPage   = lazy(() => import('@/pages/session/SessionHistoryPage'));
const ResumesPage          = lazy(() => import('@/pages/resume/ResumesPage'));
const ProfilePage          = lazy(() => import('@/pages/profile/ProfilePage'));
const ResumeBuilderPage    = lazy(() => import('@/pages/resume-builder/ResumeBuilderPage'));
const ResumeEditorPage     = lazy(() => import('@/pages/resume-builder/ResumeEditorPage'));
const DashboardPage        = lazy(() => import('@/pages/dashboard/DashboardPage'));
const JobMatchPage         = lazy(() => import('@/pages/job-match/JobMatchPage'));
const JobMatchResultPage   = lazy(() => import('@/pages/job-match/JobMatchResultPage'));
const PortfolioPage        = lazy(() => import('@/pages/portfolio/PortfolioPage'));
const PortfolioEditorPage  = lazy(() => import('@/pages/portfolio/PortfolioEditorPage'));
const PublicPortfolioPage  = lazy(() => import('@/pages/portfolio/PublicPortfolioPage'));

// ─── Admin Pages ──────────────────────────────────────────────────
const AdminLoginPage       = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminDashboardPage   = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminUsersPage       = lazy(() => import('@/pages/admin/AdminUsersPage'));
const AdminInterviewsPage  = lazy(() => import('@/pages/admin/AdminInterviewsPage'));
const AdminSessionsPage    = lazy(() => import('@/pages/admin/AdminSessionsPage'));
const AdminResumesPage     = lazy(() => import('@/pages/admin/AdminResumesPage'));
const AdminAnalyticsPage   = lazy(() => import('@/pages/admin/AdminAnalyticsPage'));
const AdminPromptsPage     = lazy(() => import('@/pages/admin/AdminPromptsPage'));
const AdminLogsPage        = lazy(() => import('@/pages/admin/AdminLogsPage'));

// ─── Route Guards ─────────────────────────────────────────────────

/**
 * ProtectedRoute — Requires authentication.
 * Redirects to /login if user is not authenticated.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

/**
 * GuestRoute — Only for non-authenticated users.
 * Redirects to /dashboard if already logged in as a user.
 */
const GuestRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return children;
  return <Navigate to="/dashboard" replace />;
};

/**
 * AdminRoute — Only for authenticated admins (via AdminAuthContext).
 * Redirects to /admin/login if not authenticated.
 * Redirects to /dashboard if authenticated but not admin.
 */
const AdminRoute = ({ children }) => {
  const { isAdminAuthenticated, isLoading } = useAdminAuth();
  if (isLoading) return null; // wait for session restore
  if (!isAdminAuthenticated) return <Navigate to="/admin/login" replace />;
  return children;
};

const AdminPermissionRoute = ({ permission, children }) => {
  const { hasPermission, isLoading } = useAdminAuth();
  if (isLoading) return null;
  if (!hasPermission(permission)) {
    return <Navigate to="/admin" replace />;
  }
  return children;
};

/**
 * AdminGuestRoute — /admin/login page.
 * If already authenticated as admin, redirect to /admin.
 */
const AdminGuestRoute = ({ children }) => {
  const { isAdminAuthenticated, isLoading } = useAdminAuth();
  if (isLoading) return null;
  if (isAdminAuthenticated) return <Navigate to="/admin" replace />;
  return children;
};

// ─── App ──────────────────────────────────────────────────────────
export default function App() {
  return (
    <Routes>
      {/* ── Public ──────────────────────────────── */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/p/:slug" element={<Suspense fallback={<SuspenseLoader />}><PublicPortfolioPage /></Suspense>} />

      {/* ── Guest-only (auth) ────────────────────── */}
      <Route element={<AuthLayout />}>
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route
          path="/login"
          element={<GuestRoute><LoginPage /></GuestRoute>}
        />
        <Route
          path="/register"
          element={<GuestRoute><RegisterPage /></GuestRoute>}
        />
      </Route>

      {/* ── Admin Login (guest-only for admins) ──── */}
      <Route
        path="/admin/login"
        element={
          <ErrorBoundary>
            <Suspense fallback={<SuspenseLoader />}>
              <AdminGuestRoute>
                <AdminLoginPage />
              </AdminGuestRoute>
            </Suspense>
          </ErrorBoundary>
        }
      />

      {/* ── Admin protected routes ────────────────── */}
      <Route
        element={
          <AdminRoute>
            <ErrorBoundary>
              <Suspense fallback={<SuspenseLoader />}>
                <AdminLayout />
              </Suspense>
            </ErrorBoundary>
          </AdminRoute>
        }
      >
        <Route path="/admin"             element={<AdminDashboardPage />} />
        <Route path="/admin/users"       element={<AdminPermissionRoute permission="view:users"><AdminUsersPage /></AdminPermissionRoute>} />
        <Route path="/admin/interviews"  element={<AdminPermissionRoute permission="view:users"><AdminInterviewsPage /></AdminPermissionRoute>} />
        <Route path="/admin/resumes"     element={<AdminPermissionRoute permission="view:users"><AdminResumesPage /></AdminPermissionRoute>} />
        <Route path="/admin/sessions"    element={<AdminPermissionRoute permission="view:users"><AdminSessionsPage /></AdminPermissionRoute>} />
        <Route path="/admin/analytics"    element={<AdminPermissionRoute permission="view:analytics"><AdminAnalyticsPage /></AdminPermissionRoute>} />
        <Route path="/admin/prompts"      element={<AdminPermissionRoute permission="view:prompts"><AdminPromptsPage /></AdminPermissionRoute>} />
        <Route path="/admin/logs"         element={<AdminPermissionRoute permission="view:logs"><AdminLogsPage /></AdminPermissionRoute>} />
      </Route>

      {/* ── Protected (dashboard) ────────────────── */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard"                    element={<DashboardPage />} />
        <Route path="/interviews"                   element={<InterviewListPage />} />
        <Route path="/interviews/new"               element={<NewInterviewPage />} />
        <Route path="/interviews/:id/session"       element={<InterviewSessionPage />} />
        <Route path="/sessions/:id/results"         element={<SessionResultPage />} />
        <Route path="/sessions"                     element={<SessionHistoryPage />} />
        <Route path="/resumes"                      element={<ResumesPage />} />
        <Route path="/resume-builder"               element={<ResumeBuilderPage />} />
        <Route path="/resume-builder/:id"           element={<ResumeEditorPage />} />
        <Route path="/portfolio"                    element={<PortfolioPage />} />
        <Route path="/portfolio/:id"                element={<PortfolioEditorPage />} />
        <Route path="/job-match"                    element={<JobMatchPage />} />
        <Route path="/job-match/:id"                element={<JobMatchResultPage />} />
        <Route path="/profile"                      element={<ProfilePage />} />
      </Route>

      {/* ── 404 fallback ─────────────────────────── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

