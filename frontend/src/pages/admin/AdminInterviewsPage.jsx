/**
 * pages/admin/AdminInterviewsPage.jsx
 *
 * Lists the interviews that candidates created.
 */

import { useState, useEffect, useCallback } from 'react';
import { Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { getAdminInterviews, deleteAdminInterview } from '@/services/admin.service';
import { useAdminAuth } from '@/context';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  draft:       'badge-slate',
  ready:       'badge-brand',
  in_progress: 'badge-warning',
  completed:   'badge-success',
};

// ─── Main View Controller ─────────────────────────────────────────
export default function AdminInterviewsPage() {
  const { hasPermission } = useAdminAuth();
  const canDelete = hasPermission('delete:content');
  const [data, setData]               = useState({ interviews: [], total: 0, pages: 1 });
  const [page, setPage]               = useState(1);
  const [delItem, setDelItem]         = useState(null);
  
  const [loading, setLoading]         = useState(true);

  const fetchInterviews = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getAdminInterviews({ page, limit: 12 }));
    } catch {
      toast.error('Failed to load candidate interviews.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchInterviews(); }, [fetchInterviews]);

  const handleDeleteInterview = async (id) => {
    try {
      await deleteAdminInterview(id);
      toast.success('Interview logs deleted.');
      setDelItem(null);
      fetchInterviews();
    } catch {
      toast.error('Deletion failed.');
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-8 relative">

      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Interviews</h1>
          <p className="text-slate-400 text-sm mt-0.5">{data.total} created by candidates</p>
        </div>
        
      </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  <th className="text-left text-slate-400 font-medium px-4 py-3">Job / Company</th>
                  <th className="text-left text-slate-400 font-medium px-4 py-3">User</th>
                  <th className="text-left text-slate-400 font-medium px-4 py-3">Level</th>
                  <th className="text-left text-slate-400 font-medium px-4 py-3">Questions</th>
                  <th className="text-left text-slate-400 font-medium px-4 py-3">Status</th>
                  <th className="text-left text-slate-400 font-medium px-4 py-3">Created</th>
                  <th className="text-right text-slate-400 font-medium px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((__, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-white/5 rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : data.interviews.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-500 text-xs">No interviews log recorded on the platform.</td>
                  </tr>
                ) : (
                  data.interviews.map((iv) => (
                    <tr key={iv._id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-white font-medium truncate max-w-[200px]">{iv.jobTitle}</p>
                        <p className="text-slate-500 text-xs">{iv.company || '—'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-300 text-xs font-semibold">{iv.userId?.name ?? '—'}</p>
                        <p className="text-slate-500 text-[10px]">{iv.userId?.email ?? ''}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge bg-slate-600/20 text-slate-300 border border-slate-500/30 capitalize">{iv.experienceLevel}</span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-300">{iv.numberOfQuestions}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${STATUS_COLORS[iv.status] ?? 'badge-slate'} capitalize`}>
                          {iv.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        {new Date(iv.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setDelItem(iv)}
                        hidden={!canDelete}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          title="Delete Logs"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data.pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/8">
              <p className="text-slate-500 text-xs">Page {page} of {data.pages}</p>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white disabled:opacity-40 transition-all">
                  <ChevronLeft size={15} />
                </button>
                <button disabled={page === data.pages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white disabled:opacity-40 transition-all">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>

      {/* Confirmation & Edit Overlays */}
      {delItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#14142a] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4">
            <h3 className="text-white font-semibold text-lg flex items-center gap-2">
              <Trash2 className="text-red-500" size={18} />
              Delete Log Details?
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Are you sure you want to permanently delete candidate <strong className="text-white">{delItem.userId?.name}</strong>'s mock interview log: <strong className="text-white">{delItem.jobTitle}</strong>?
            </p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => handleDeleteInterview(delItem._id)} className="btn-danger flex-1">Delete Log</button>
              <button onClick={() => setDelItem(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
