/**
 * ResumeSourcePicker — upload a resume file, or choose an existing resume.
 * onPick receives { resumeId } or { builtResumeId } and creates something from it.
 */

import { useRef, useState } from 'react';
import { FilePen, FileText, Loader2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { resumeAPI } from '@/services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ResumeSourcePicker({ title, description, uploads, built = [], busyId, disabled, onUploaded, onPick }) {
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const locked = disabled || uploading;

  const upload = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) return toast.error('File size must be under 5MB');

    setUploading(true);
    try {
      const form = new FormData();
      form.append('resume', file);
      const { data } = await resumeAPI.upload(form);
      if (data.resume.parseStatus !== 'parsed') {
        return toast.error('This file has no readable text. Use a PDF or Word file that is not a scan.');
      }
      onUploaded(data.resume);
      await onPick({ resumeId: data.resume._id });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const options = [
    ...uploads.map((r) => ({ id: r._id, name: r.originalName, source: { resumeId: r._id }, icon: FileText })),
    ...built.map((r) => ({ id: r._id, name: r.title, source: { builtResumeId: r._id }, icon: FilePen })),
  ];

  return (
    <section className="card p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-slate-400 text-sm mt-1">{description}</p>
        </div>
        <button onClick={() => fileInput.current.click()} disabled={locked} className="btn-primary flex-shrink-0">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Working...' : 'Upload Resume'}
        </button>
        <input ref={fileInput} type="file" accept=".pdf,.doc,.docx" onChange={upload} className="hidden" aria-label="Upload resume file" />
      </div>
      {options.length > 0 && (
        <div className="border-t border-surface-border pt-4">
          <p className="text-xs text-slate-500 mb-2">Or choose one you already have</p>
          <div className="flex flex-wrap gap-2">
            {options.map(({ id, name, source, icon: Icon }) => (
              <button key={id} onClick={() => onPick(source)} disabled={locked} className="btn-secondary text-sm py-2 max-w-full">
                {busyId === id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
                <span className="truncate">{name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
