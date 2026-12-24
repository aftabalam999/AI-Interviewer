/** CoverLetter — writes a letter for the job, which the candidate can edit, copy and download. */

import { useCallback, useEffect, useState } from 'react';
import { Copy, Download, Loader2, Mail, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobMatchAPI } from '@/services/api';

const MAX_CHARS = 5000;
const TYPING_PAUSE_MS = 800;

export default function CoverLetter({ match }) {
  const [letter, setLetter] = useState(match.coverLetter);
  const [saved, setSaved] = useState(match.coverLetter);
  const [busy, setBusy] = useState(false);

  const write = async () => {
    if (letter && !window.confirm('Write a new letter? It replaces this one.')) return;
    setBusy(true);
    try {
      const { data } = await jobMatchAPI.createCoverLetter(match._id);
      setLetter(data.coverLetter);
      setSaved(data.coverLetter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not write the letter');
    } finally {
      setBusy(false);
    }
  };

  const save = useCallback(async () => {
    if (letter === saved) return;
    try {
      await jobMatchAPI.updateCoverLetter(match._id, letter);
      setSaved(letter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the letter. Your changes are still on this page.', { id: 'letter' });
    }
  }, [letter, saved, match._id]);

  useEffect(() => {
    if (busy) return undefined; // a new letter is on its way
    const timer = setTimeout(save, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [save, busy]);

  const copy = () => navigator.clipboard.writeText(letter)
    .then(() => toast.success('Letter copied'), () => toast.error('Could not copy the letter'));

  const download = () => {
    const url = URL.createObjectURL(new Blob([letter], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `Cover letter - ${(match.company || match.jobTitle).replace(/[\\/:*?"<>|]/g, ' ')}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  return (
    <section className="card p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white flex items-center gap-2"><Mail className="w-5 h-5 text-brand-400" /> Cover letter</h3>
          <p className="text-slate-400 text-sm mt-1">Written from your resume for this job. Read it through before you send it.</p>
        </div>
        <button onClick={write} disabled={busy} className={`${letter ? 'btn-secondary' : 'btn-primary'} flex-shrink-0`}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : letter ? <RefreshCw className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
          {busy ? 'Writing...' : letter ? 'Write Again' : 'Write Letter'}
        </button>
      </div>
      {(letter || saved) && (
        <>
          <textarea
            value={letter} onChange={(e) => setLetter(e.target.value)} onBlur={save} disabled={busy}
            maxLength={MAX_CHARS} aria-label="Cover letter" className="form-textarea h-96 leading-relaxed"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={copy} className="btn-ghost"><Copy className="w-4 h-4" /> Copy</button>
            <button onClick={download} className="btn-ghost"><Download className="w-4 h-4" /> Download</button>
            <span className="text-xs text-slate-500 ml-auto" role="status">{letter === saved ? 'Saved' : 'Saving...'}</span>
          </div>
        </>
      )}
    </section>
  );
}
