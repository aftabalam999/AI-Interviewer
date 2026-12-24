import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { builtResumeAPI, jobMatchAPI, resumeAPI } from '@/services/api';
import ResumeSourcePicker from '@/features/resume-import/ResumeSourcePicker';
import ScoreRing from '@/features/job-match/ScoreRing';

const MIN_CHARS = 50;
const MAX_CHARS = 5000;

export default function JobMatchPage() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [built, setBuilt] = useState([]);
  const [busy, setBusy] = useState(null);
  const [job, setJob] = useState({ jobTitle: '', company: '', jobDescription: '' });

  useEffect(() => {
    Promise.all([jobMatchAPI.getAll(), resumeAPI.getAll(), builtResumeAPI.getAll()])
      .then(([m, u, b]) => {
        setMatches(m.data.matches || []);
        setUploads((u.data.resumes || []).filter((r) => r.parseStatus === 'parsed'));
        setBuilt(b.data.resumes || []);
      })
      .catch(() => toast.error('Failed to load your job matches'));
  }, []);

  const ready = job.jobTitle.trim() && job.jobDescription.trim().length >= MIN_CHARS;
  const field = (name) => ({
    value: job[name],
    onChange: (e) => setJob((prev) => ({ ...prev, [name]: e.target.value })),
    disabled: busy !== null,
  });

  const compare = async (source) => {
    setBusy(source.resumeId || source.builtResumeId);
    const id = toast.loading('Comparing your resume with the job...');
    try {
      const { data } = await jobMatchAPI.create({ ...job, ...source });
      toast.success('Here is how you match', { id });
      navigate(`/job-match/${data.match._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not compare your resume', { id });
      setBusy(null);
    }
  };

  const remove = async (match) => {
    if (!window.confirm(`Delete the match for "${match.jobTitle}"? Its cover letter is deleted too.`)) return;
    try {
      await jobMatchAPI.delete(match._id);
      setMatches((prev) => prev.filter((m) => m._id !== match._id));
      toast.success('Job match deleted');
    } catch {
      toast.error('Failed to delete the job match');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-display font-bold text-white">Job Match</h2>
        <p className="text-slate-400 mt-1">See how well your resume fits a job, what is missing, and get a cover letter for it.</p>
      </div>

      <section className="card p-6 space-y-5">
        <h3 className="font-semibold text-white">1. Paste the job</h3>
        <div className="grid sm:grid-cols-2 gap-5">
          <label>
            <span className="form-label">Job title</span>
            <input {...field('jobTitle')} maxLength={200} placeholder="e.g. Frontend Developer" className="form-input" />
          </label>
          <label>
            <span className="form-label">Company (optional)</span>
            <input {...field('company')} maxLength={200} placeholder="e.g. Acme" className="form-input" />
          </label>
        </div>
        <label className="block">
          <span className="form-label">
            Job description <span className="text-slate-500 font-normal text-xs ml-1">at least {MIN_CHARS} characters, {job.jobDescription.length}/{MAX_CHARS}</span>
          </span>
          <textarea {...field('jobDescription')} maxLength={MAX_CHARS} placeholder="Paste the full text of the job advert" className="form-textarea h-48" />
        </label>
      </section>

      <ResumeSourcePicker
        title="2. Choose your resume"
        description={ready ? 'Pick the resume you want to send for this job.' : 'Fill in the job title and description first.'}
        uploads={uploads}
        built={built}
        busyId={busy}
        disabled={busy !== null || !ready}
        onUploaded={(resume) => setUploads((prev) => [resume, ...prev])}
        onPick={compare}
      />

      {matches.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-semibold text-white">Your matches</h3>
          <ul className="grid lg:grid-cols-2 gap-4">
            {matches.map((m) => (
              <li key={m._id} className="card flex items-center pr-4 min-w-0">
                <Link to={`/job-match/${m._id}`} className="group flex items-center gap-4 p-4 min-w-0 flex-1">
                  <ScoreRing score={m.score} size={60} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-white font-medium truncate">{m.jobTitle}</span>
                    <span className="block text-xs text-slate-500 mt-1 truncate">
                      {[m.company, m.resumeName, new Date(m.createdAt).toLocaleDateString()].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-brand-400 flex-shrink-0" />
                </Link>
                <button onClick={() => remove(m)} className="btn-danger p-2" aria-label={`Delete the match for ${m.jobTitle}`}><Trash2 className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
