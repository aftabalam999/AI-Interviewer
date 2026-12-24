import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, CircleDashed, Copy, FilePen, Loader2, MessageSquarePlus, PenLine, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { builtResumeAPI, jobMatchAPI } from '@/services/api';
import CoverLetter from '@/features/job-match/CoverLetter';
import ScoreRing from '@/features/job-match/ScoreRing';

const GROUPS = [
  { status: 'missing', title: 'Missing from your resume', icon: XCircle, color: 'text-red-400' },
  { status: 'partial', title: 'Partly there', icon: CircleDashed, color: 'text-amber-400' },
  { status: 'met', title: 'You have this', icon: CheckCircle, color: 'text-emerald-400' },
];

const verdict = (score) => {
  if (score >= 70) return 'Strong match';
  return score >= 40 ? 'Possible match' : 'Weak match so far';
};

const copy = (text) => navigator.clipboard.writeText(text)
  .then(() => toast.success('Copied'), () => toast.error('Could not copy the text'));

export default function JobMatchResultPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setMatch(null);
    jobMatchAPI.getById(id)
      .then(({ data }) => { if (!cancelled) setMatch(data.match); })
      .catch((err) => {
        if (cancelled) return;
        toast.error(err.response?.data?.message || 'Failed to open the job match');
        navigate('/job-match', { replace: true });
      });
    return () => { cancelled = true; };
  }, [id, navigate]);

  if (!match) return <div className="flex justify-center py-32"><Loader2 className="w-8 h-8 animate-spin text-brand-400" aria-label="Loading" /></div>;

  const editResume = async () => {
    if (match.builtResumeId) return navigate(`/resume-builder/${match.builtResumeId}`);
    setOpening(true);
    const toastId = toast.loading('Opening your resume in the builder...');
    try {
      const { data } = await builtResumeAPI.create({ resumeId: match.resumeId });
      toast.success('A copy of your resume is ready to edit', { id: toastId });
      navigate(`/resume-builder/${data.resume._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not open the resume', { id: toastId });
      setOpening(false);
    }
  };

  const { jobTitle, company, jobDescription, resumeId } = match;
  const met = match.requirements.filter((r) => r.status === 'met').length;

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <Link to="/job-match" className="btn-ghost"><ArrowLeft className="w-4 h-4" /> All matches</Link>

      <section className="card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
        <ScoreRing score={match.score} />
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-display font-bold text-white break-words">{verdict(match.score)}</h2>
          <p className="text-slate-400 mt-1 break-words">{[jobTitle, company].filter(Boolean).join(' at ')} · {match.resumeName}</p>
          {match.summary && <p className="text-slate-300 mt-4 leading-relaxed">{match.summary}</p>}
          <p className="text-sm text-slate-500 mt-3">
            You meet {met} of {match.requirements.length} requirements. Must-haves count double. This is an estimate, not the employer&apos;s decision.
          </p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-3 mt-5">
            <Link to="/interviews/new" state={{ jobTitle, company, jobDescription, resumeId }} className="btn-primary">
              <MessageSquarePlus className="w-4 h-4" /> Practice This Interview
            </Link>
            {(match.builtResumeId || resumeId) && (
              <button onClick={editResume} disabled={opening} className="btn-secondary">
                {opening ? <Loader2 className="w-4 h-4 animate-spin" /> : <FilePen className="w-4 h-4" />} Improve My Resume
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="space-y-6">
        {GROUPS.map(({ status, title, icon: Icon, color }) => {
          // Must-haves first
          const items = match.requirements.filter((r) => r.status === status).sort((a, b) => b.mustHave - a.mustHave);
          if (!items.length) return null;
          return (
            <section key={status} className="card p-6">
              <h3 className="font-semibold text-white flex items-center gap-2 mb-4"><Icon className={`w-5 h-5 ${color}`} /> {title} ({items.length})</h3>
              <ul className="divide-y divide-surface-border">
                {items.map((r) => (
                  <li key={r.name} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-white font-medium flex flex-wrap items-center gap-2">
                      {r.name} {r.mustHave && <span className="badge-brand">Must-have</span>}
                    </p>
                    {r.evidence && <p className="text-sm text-slate-400 mt-1">In your resume: “{r.evidence}”</p>}
                    {r.advice && status !== 'met' && <p className="text-sm text-slate-300 mt-1">{r.advice}</p>}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {match.rewrites.length > 0 && (
        <section className="card p-6">
          <h3 className="font-semibold text-white flex items-center gap-2"><PenLine className="w-5 h-5 text-brand-400" /> Lines worth rewriting</h3>
          <p className="text-sm text-slate-400 mt-1 mb-5">Copy what is true for you into your resume. Replace [number] with your real figure.</p>
          <ul className="space-y-4">
            {match.rewrites.map((r) => (
              <li key={r.current} className="rounded-xl border border-surface-border p-4">
                <p className="text-sm text-slate-500">Now: {r.current}</p>
                <div className="flex items-start gap-3 mt-2">
                  <p className="text-white flex-1 min-w-0">{r.improved}</p>
                  <button onClick={() => copy(r.improved)} className="btn-ghost p-2" aria-label="Copy the new line"><Copy className="w-4 h-4" /></button>
                </div>
                {r.reason && <p className="text-sm text-slate-400 mt-2">{r.reason}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <CoverLetter key={match._id} match={match} />
    </div>
  );
}
