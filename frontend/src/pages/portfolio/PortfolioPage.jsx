import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ExternalLink, Globe, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { builtResumeAPI, portfolioAPI, resumeAPI } from '@/services/api';
import ResumeSourcePicker from '@/features/resume-import/ResumeSourcePicker';
import { THEMES, resolveTheme } from '@/features/portfolio/themes';

export default function PortfolioPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [portfolios, setPortfolios] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [built, setBuilt] = useState([]);
  const [busy, setBusy] = useState(null);
  const startedFrom = useRef(null);

  useEffect(() => {
    Promise.all([portfolioAPI.getAll(), resumeAPI.getAll(), builtResumeAPI.getAll()])
      .then(([p, u, b]) => {
        setPortfolios(p.data.portfolios || []);
        setUploads((u.data.resumes || []).filter((r) => r.parseStatus === 'parsed'));
        setBuilt(b.data.resumes || []);
      })
      .catch(() => toast.error('Failed to load your portfolios'));
  }, []);

  const create = useCallback(async (source) => {
    setBusy(source.resumeId || source.builtResumeId);
    const id = toast.loading('Creating your portfolio...');
    try {
      const { data } = await portfolioAPI.create(source);
      toast.success('Portfolio created. Check it, then publish it.', { id });
      if (data.truncated) {
        toast('Your resume is long, so its last part may be missing. Please check the end.', { icon: '⚠️', duration: 8000 });
      }
      navigate(`/portfolio/${data.portfolio._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create the portfolio', { id });
      setBusy(null);
    }
  }, [navigate]);

  // "Create portfolio" on the Resumes page opens this page with a resume chosen
  useEffect(() => {
    const resumeId = state?.resumeId;
    if (!resumeId || startedFrom.current === resumeId) return;
    startedFrom.current = resumeId;
    navigate('.', { replace: true, state: null }); // a reload must not create another one
    create({ resumeId });
  }, [state, create, navigate]);

  const remove = async (portfolio) => {
    if (!window.confirm('Delete this portfolio? Its public link stops working. This cannot be undone.')) return;
    try {
      await portfolioAPI.delete(portfolio._id);
      setPortfolios((prev) => prev.filter((p) => p._id !== portfolio._id));
      toast.success('Portfolio deleted');
    } catch {
      toast.error('Failed to delete portfolio');
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div>
        <h2 className="text-2xl font-display font-bold text-white">Portfolio</h2>
        <p className="text-slate-400 mt-1">Turn your resume into a personal website and share it with one link.</p>
      </div>

      {portfolios.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-semibold text-white">Your portfolios</h3>
          <div className="grid lg:grid-cols-2 gap-4">
            {portfolios.map((p) => (
              <div key={p._id} className="card p-4 sm:p-5 flex items-center gap-2 sm:gap-4 min-w-0">
                <div className="p-2.5 rounded-xl flex-shrink-0" style={{ backgroundColor: p.accentColor }}>
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white font-medium truncate">/p/{p.slug}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    <span className={`badge mr-2 ${p.published ? 'badge-success' : 'badge-slate'}`}>{p.published ? 'Public' : 'Private'}</span>
                    {THEMES.find((t) => t.id === resolveTheme(p.theme))?.name}
                  </p>
                </div>
                {p.published && (
                  <a href={`/p/${p.slug}`} target="_blank" rel="noreferrer" className="btn-ghost p-2" aria-label="Open public page"><ExternalLink className="w-4 h-4" /></a>
                )}
                <Link to={`/portfolio/${p._id}`} className="btn-secondary p-2" aria-label={`Edit ${p.slug}`}><Pencil className="w-4 h-4" /></Link>
                <button onClick={() => remove(p)} className="btn-danger p-2" aria-label={`Delete ${p.slug}`}><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </section>
      )}

      <ResumeSourcePicker
        title="Create a portfolio from your resume"
        description="We build the website from your resume. It stays private until you publish it."
        uploads={uploads}
        built={built}
        busyId={busy}
        disabled={busy !== null}
        onUploaded={(resume) => setUploads((prev) => [resume, ...prev])}
        onPick={create}
      />
    </div>
  );
}
