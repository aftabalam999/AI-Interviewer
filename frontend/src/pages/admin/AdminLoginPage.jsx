/**
 * pages/admin/AdminLoginPage.jsx
 *
 * Dedicated admin login page at /admin/login.
 * Staff sign in with Google; AuthCallbackPage then opens /admin for them.
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { useAdminAuth } from '@/context';

const GOOGLE_LOGIN_URL = `${import.meta.env.VITE_API_URL || '/api'}/auth/google`;

export default function AdminLoginPage() {
  const navigate                = useNavigate();
  const { isAdminAuthenticated } = useAdminAuth();

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (isAdminAuthenticated) navigate('/admin', { replace: true });
  }, [isAdminAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-[#07070f] flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-red-600/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-orange-600/6 rounded-full blur-[100px] pointer-events-none" />

      {/* Card */}
      <div className="relative w-full max-w-md">

        {/* Top badge */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20">
            <Shield size={14} className="text-red-400" />
            <span className="text-red-300 text-xs font-semibold tracking-wide uppercase">Admin Access Only</span>
          </div>
        </div>

        {/* Login card */}
        <div className="bg-[#0f0f1e]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">

          {/* Logo / Title */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-red-500/20">
              <Shield size={26} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Sign in with your admin Google account</p>
          </div>

          <a href={GOOGLE_LOGIN_URL} id="admin-login-btn" className="btn-primary w-full">
            <FcGoogle className="w-5 h-5" />
            Continue with Google
          </a>

          {/* Security notice */}
          <p className="text-center text-slate-600 text-xs mt-6">
            This panel is restricted to authorized administrators only.
            <br />Unauthorized access is monitored and logged.
          </p>
        </div>

        {/* Back to main site */}
        <p className="text-center mt-4">
          <a href="/" className="text-slate-500 text-xs hover:text-slate-300 transition-colors">
            ← Back to main site
          </a>
        </p>
      </div>
    </div>
  );
}
