/**
 * layouts/AdminLayout.jsx
 *
 * The root shell for all admin pages.
 * Composed of:
 *  - Desktop: collapsible sidebar (icon-only or full width) + topbar + page content
 *  - Mobile: hidden sidebar, topbar with hamburger, MobileDrawer overlay
 *
 * State managed here (not in child components) to keep layout logic centralized:
 *  - collapsed    — sidebar collapsed state (persisted in localStorage)
 *  - mobileOpen   — mobile drawer open state
 */

import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import AdminSidebar   from '@/components/admin/sidebar/AdminSidebar';
import MobileDrawer   from '@/components/admin/sidebar/MobileDrawer';
import AdminTopbar    from '@/components/admin/topbar/AdminTopbar';

// ─── Persist helpers ──────────────────────────────────────────────
const getStored = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

export default function AdminLayout() {
  const [collapsed,   setCollapsed]   = useState(() => getStored('admin-sidebar-collapsed', false));
  const [mobileOpen,  setMobileOpen]  = useState(false);

  // Persist preferences
  useEffect(() => {
    localStorage.setItem('admin-sidebar-collapsed', JSON.stringify(collapsed));
  }, [collapsed]);

  // Close mobile drawer on resize to lg+
  useEffect(() => {
    const handler = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const sidebarW = collapsed ? 'w-[70px]' : 'w-[240px]';

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 bg-[#080814] text-white`}>

      {/* ── Desktop Sidebar ──────────────────────────────────── */}
      <aside
        className={`
          hidden lg:flex flex-col flex-shrink-0
          ${sidebarW}
          transition-all duration-300 ease-in-out
          bg-[#0c0c1d] border-r border-white/[0.07]
          relative
        `}
      >
        {/* Sidebar content */}
        <div className="flex-1 min-h-0">
          <AdminSidebar collapsed={collapsed} onNavClick={() => {}} />
        </div>

        {/* Collapse toggle button — floats on the right edge */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`
            absolute -right-3 top-20 z-10
            w-6 h-6 rounded-full flex items-center justify-center
            text-slate-400 hover:text-white transition-all duration-200
            bg-[#1a1a35] border border-white/10 hover:border-white/20
          `}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed
            ? <ChevronRight size={12} />
            : <ChevronLeft size={12} />
          }
        </button>
      </aside>

      {/* ── Mobile Drawer ────────────────────────────────────── */}
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* ── Main Content Area ────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Topbar */}
        <AdminTopbar
          onMenuClick={() => setMobileOpen(true)}
        />

        {/* Page content — scrollable */}
        <main className={`
          flex-1 overflow-y-auto
          bg-[#080814]
        `}>
          <div className="p-4 lg:p-6 max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
