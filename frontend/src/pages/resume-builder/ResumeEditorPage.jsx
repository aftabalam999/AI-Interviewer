import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Download, Loader2, MessageSquarePlus, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { builtResumeAPI, resumeAPI } from '@/services/api';
import ContentForm from '@/features/resume-builder/ContentForm';
import PdfPreview from '@/features/resume-builder/PdfPreview';
import { COLORS, TEMPLATES } from '@/features/resume-builder/templates';

// Rare enough to stay far below the API rate limit during a long edit
const AUTOSAVE_MS = 20_000;

export default function ResumeEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [saveState, setSaveState] = useState('saved'); // 'saved' | 'unsaved' | 'saving'
  const [working, setWorking] = useState(null); // 'download' | 'interview'
  const [tab, setTab] = useState('edit'); // small screens show one side at a time

  const latest = useRef(null);  // what is on screen
  const savedAs = useRef(null); // what the server has

  useEffect(() => {
    builtResumeAPI.getById(id)
      .then(({ data: { resume: r } }) => {
        const loaded = { title: r.title, template: r.template, accentColor: r.accentColor, content: r.content };
        latest.current = loaded;
        savedAs.current = loaded;
        setResume(loaded);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Failed to open the resume');
        navigate('/resume-builder', { replace: true });
      });
  }, [id, navigate]);

  const change = (update) => {
    const next = { ...latest.current, ...update(latest.current) };
    latest.current = next;
    setResume(next);
    setSaveState('unsaved');
  };

  const save = useCallback(async () => {
    const snapshot = latest.current;
    if (!snapshot || snapshot === savedAs.current) return true;
    setSaveState('saving');
    try {
      await builtResumeAPI.update(id, snapshot);
      savedAs.current = snapshot;
      setSaveState(latest.current === snapshot ? 'saved' : 'unsaved');
      return true;
    } catch (err) {
      setSaveState('unsaved');
      toast.error(err.response?.data?.message || 'Could not save. Your changes are still on this page.', { id: 'save-error' });
      return false;
    }
  }, [id]);

  useEffect(() => {
    const timer = setInterval(save, AUTOSAVE_MS);
    const warn = (event) => {
      if (latest.current !== savedAs.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeunload', warn);
      save(); // leaving for another page of the app
    };
  }, [save]);

  const makeFile = async () => {
    const { createPdf } = await import('@/features/resume-builder/renderPdf');
    const name = (latest.current.title.trim() || 'Resume').replace(/[\\/:*?"<>|]/g, '-');
    return new File([await createPdf(latest.current)], `${name}.pdf`, { type: 'application/pdf' });
  };

  const download = async () => {
    setWorking('download');
    try {
      const file = await makeFile();
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      save();
    } catch (err) {
      console.error(err);
      toast.error('Could not create the PDF');
    } finally {
      setWorking(null);
    }
  };

  // Interviews use uploaded resumes, so add the finished PDF to that list
  const useForInterviews = async () => {
    setWorking('interview');
    const toastId = toast.loading('Adding to My Resumes...');
    try {
      const form = new FormData();
      form.append('resume', await makeFile());
      await resumeAPI.upload(form);
      save();
      toast.success('Added to My Resumes. You can now choose it for an interview.', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add the resume', { id: toastId });
    } finally {
      setWorking(null);
    }
  };

  if (!resume) {
    return <div className="flex justify-center py-32"><Loader2 className="w-8 h-8 animate-spin text-brand-400" /></div>;
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col xl:flex-row xl:items-center gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Link to="/resume-builder" className="btn-ghost p-2" aria-label="Back to Resume Builder"><ArrowLeft className="w-4 h-4" /></Link>
          <input
            value={resume.title}
            onChange={(e) => change(() => ({ title: e.target.value }))}
            maxLength={100}
            aria-label="Resume title"
            className="form-input font-semibold max-w-md"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap" role="status">
            {saveState === 'saved' ? <span className="inline-flex items-center gap-1"><Check className="w-3 h-3" /> Saved</span>
              : saveState === 'saving' ? 'Saving...' : 'Not saved yet'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={save} disabled={saveState !== 'unsaved'} className="btn-secondary disabled:opacity-40"><Save className="w-4 h-4" /> Save</button>
          <button onClick={useForInterviews} disabled={working !== null} className="btn-secondary">
            {working === 'interview' ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquarePlus className="w-4 h-4" />} Use for Interviews
          </button>
          <button onClick={download} disabled={working !== null} className="btn-primary">
            {working === 'download' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download PDF
          </button>
        </div>
      </div>

      <div className="card p-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Template">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => change(() => ({ template: t.id }))}
              aria-pressed={resume.template === t.id}
              title={t.desc}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${resume.template === t.id
                ? 'border-brand-500 bg-brand-600/20 text-white' : 'border-surface-border text-slate-400 hover:text-white'}`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Colour">
          {COLORS.map((color) => (
            <button
              key={color}
              onClick={() => change(() => ({ accentColor: color }))}
              aria-label={`Colour ${color}`}
              aria-pressed={resume.accentColor === color}
              style={{ backgroundColor: color }}
              className={`w-7 h-7 rounded-full border-2 ${resume.accentColor === color ? 'border-white' : 'border-transparent'}`}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-2 lg:hidden">
        {[['edit', 'Edit'], ['preview', 'Preview']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} aria-pressed={tab === key} className={`flex-1 ${tab === key ? 'btn-primary' : 'btn-secondary'}`}>{label}</button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <div className={tab === 'edit' ? '' : 'hidden lg:block'}>
          <ContentForm
            content={resume.content}
            onChange={(update) => change((prev) => ({ content: update(prev.content) }))}
          />
        </div>
        <div className={`lg:sticky lg:top-0 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto ${tab === 'preview' ? '' : 'hidden lg:block'}`}>
          <PdfPreview content={resume.content} template={resume.template} accentColor={resume.accentColor} />
        </div>
      </div>
    </div>
  );
}
