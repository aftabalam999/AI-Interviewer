import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Loader2, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { builtResumeAPI, resumeAPI } from '@/services/api';
import PdfPreview from '@/features/resume-builder/PdfPreview';
import ResumeSourcePicker from '@/features/resume-import/ResumeSourcePicker';
import { COLORS, SAMPLE, TEMPLATES } from '@/features/resume-builder/templates';

export default function ResumeBuilderPage() {
  const navigate = useNavigate();
  const [built, setBuilt] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [busy, setBusy] = useState(null); // what is being created right now

  useEffect(() => {
    Promise.all([builtResumeAPI.getAll(), resumeAPI.getAll()])
      .then(([b, u]) => {
        setBuilt(b.data.resumes || []);
        setUploads((u.data.resumes || []).filter((r) => r.parseStatus === 'parsed'));
      })
      .catch(() => toast.error('Failed to load your resumes'));
  }, []);

  const open = (data) => {
    if (data.truncated) {
      toast('Your resume is long, so its last part may be missing. Please check the end.', { icon: '⚠️', duration: 8000 });
    }
    navigate(`/resume-builder/${data.resume._id}`);
  };

  const createFromTemplate = async (template, index) => {
    setBusy(template);
    try {
      open((await builtResumeAPI.create({ template, accentColor: COLORS[index] })).data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create the resume');
      setBusy(null);
    }
  };

  const importResume = async ({ resumeId }) => {
    setBusy(resumeId);
    const id = toast.loading('AI is reading your resume...');
    try {
      const { data } = await builtResumeAPI.create({ resumeId });
      toast.success('Your resume is ready to edit', { id });
      open(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not import the resume', { id });
      setBusy(null);
    }
  };

  const remove = async (resume) => {
    if (!window.confirm(`Delete "${resume.title}"? This cannot be undone.`)) return;
    try {
      await builtResumeAPI.delete(resume._id);
      setBuilt((prev) => prev.filter((r) => r._id !== resume._id));
      toast.success('Resume deleted');
    } catch {
      toast.error('Failed to delete resume');
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div>
        <h2 className="text-2xl font-display font-bold text-white">Resume Builder</h2>
        <p className="text-slate-400 mt-1">Start from a template, or upload the resume you already have and edit it.</p>
      </div>

      {built.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-semibold text-white">Continue editing</h3>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {built.map((resume) => (
              <div key={resume._id} className="card p-4 sm:p-5 flex items-center gap-2 sm:gap-4 min-w-0">
                <div className="p-2.5 rounded-xl flex-shrink-0" style={{ backgroundColor: resume.accentColor }}>
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white font-medium truncate">{resume.title}</p>
                  <p className="text-xs text-slate-500">
                    {TEMPLATES.find((t) => t.id === resume.template)?.name} · Edited {new Date(resume.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <Link to={`/resume-builder/${resume._id}`} className="btn-secondary p-2" aria-label={`Edit ${resume.title}`}>
                  <Pencil className="w-4 h-4" />
                </Link>
                <button onClick={() => remove(resume)} className="btn-danger p-2" aria-label={`Delete ${resume.title}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <ResumeSourcePicker
        title="Edit your existing resume"
        description="We copy its text into the editor, where you can change anything and pick a design. Your original file stays as it is."
        uploads={uploads}
        busyId={busy}
        disabled={busy !== null}
        onUploaded={(resume) => setUploads((prev) => [resume, ...prev])}
        onPick={importResume}
      />

      <section className="space-y-4">
        <h3 className="font-semibold text-white">Start with a template</h3>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {TEMPLATES.map((t, i) => (
            <button
              key={t.id}
              onClick={() => createFromTemplate(t.id, i)}
              disabled={busy !== null}
              className="card p-4 text-left hover:border-brand-500/60 transition-colors disabled:opacity-60"
            >
              <PdfPreview content={SAMPLE} template={t.id} accentColor={COLORS[i]} maxPages={1} width={320} label={`${t.name} template`} />
              <div className="flex items-center justify-between gap-2 mt-4">
                <span className="font-semibold text-white">{t.name}</span>
                <span className="badge badge-brand">{t.tag}</span>
              </div>
              <p className="text-slate-400 text-sm mt-1">{t.desc}</p>
              <span className="text-brand-400 text-sm font-medium mt-3 inline-flex items-center gap-2">
                {busy === t.id && <Loader2 className="w-4 h-4 animate-spin" />} Use this template
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
