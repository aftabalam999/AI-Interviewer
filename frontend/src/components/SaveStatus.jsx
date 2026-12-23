import { Check } from 'lucide-react';

export default function SaveStatus({ state }) {
  return (
    <span className="text-xs text-slate-500 whitespace-nowrap" role="status">
      {state === 'saved' ? <span className="inline-flex items-center gap-1"><Check className="w-3 h-3" /> Saved</span>
        : state === 'saving' ? 'Saving...' : 'Not saved yet'}
    </span>
  );
}
