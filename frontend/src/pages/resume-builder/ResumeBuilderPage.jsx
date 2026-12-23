import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Loader2, Pencil, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { builtResumeAPI, resumeAPI } from '@/services/api';
import PdfPreview from '@/features/resume-builder/PdfPreview';
import { COLORS, SAMPLE, TEMPLATES } from '@/features/resume-builder/templates';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ResumeBuilderPage() {
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [built, setBuilt] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null); // what is being created right now

  useEffect(() => {
    Promise.all([builtResumeAPI.getAll(), resumeAPI.getAll()])
      .then(([b, u]) => {
        setBuilt(b.data.resumes || []);
        setUploads((u.data.resumes || []).filter((r) => r.parseStatus === 'parsed'));
      })
      .catch(() => toast.error('Failed to load your resumes'))
      .finally(() => setLoading(false));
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

  const importResume = async (resumeId) => {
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

  const uploadAndImport = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) return toast.error('File size must be under 5MB');

    setBusy('upload');
    const form = new FormData();
    form.append('resume', file);
    try {
      const { data } = await resumeAPI.upload(form);
      if (data.resume.parseStatus !== 'parsed') {
        toast.error('This file has no readable text. Use a PDF or Word file that is not a scan.');
        return setBusy(null);
      }
      setUploads((prev) => [data.resume, ...prev]);
      await importResume(data.resume._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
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
              <div key={resume._id} className="card p-5 flex items-center gap-4">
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

      <section className="card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-white">Edit your existing resume</h3>
            <p className="text-slate-400 text-sm mt-1">
              We copy its text into the editor, where you can change anything and pick a design. Your original file stays as it is.
            </p>
          </div>
          <button onClick={() => fileInput.current.click()} disabled={busy !== null} className="btn-primary flex-shrink-0">
            {busy === 'upload' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {busy === 'upload' ? 'Uploading...' : 'Upload Resume'}
          </button>
          <input ref={fileInput} type="file" accept=".pdf,.doc,.docx" onChange={uploadAndImport} className="hidden" aria-label="Upload resume file" />
        </div>
        {!loading && uploads.length > 0 && (
          <div className="border-t border-surface-border pt-4">
            <p className="text-xs text-slate-500 mb-2">Or choose one you already uploaded</p>
            <div className="flex flex-wrap gap-2">
              {uploads.map((r) => (
                <button key={r._id} onClick={() => importResume(r._id)} disabled={busy !== null} className="btn-secondary text-sm py-2 max-w-full">
                  {busy === r._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  <span className="truncate">{r.originalName}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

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
