/**
 * TemplatePicker — the templates as pictures. `strip` shows them in one row
 * that scrolls sideways, otherwise they fill a grid.
 */

import { Check } from 'lucide-react';
import { THEMES } from './themes';

export default function TemplatePicker({ value, onPick, strip = false }) {
  return (
    <div
      role="group" aria-label="Template"
      className={strip ? 'flex gap-3 overflow-x-auto p-1 pb-3 snap-x' : 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 p-1'}
    >
      {THEMES.map((t) => {
        const chosen = t.id === value;
        return (
          <button
            key={t.id} type="button" onClick={() => onPick(t)} aria-pressed={chosen}
            className={`group text-left rounded-xl overflow-hidden bg-surface-card border transition-all ${strip ? 'w-44 flex-shrink-0 snap-start' : ''} ${chosen
              ? 'border-brand-500 ring-2 ring-brand-500' : 'border-surface-border hover:border-slate-500'}`}
          >
            <span className="relative block aspect-[16/10] overflow-hidden bg-surface-hover">
              <img
                src={`/templates/${t.id}.webp`} alt="" width="640" height="400" loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {chosen && <span className="absolute top-2 right-2 p-1 rounded-full bg-brand-600 text-white"><Check className="w-4 h-4" /></span>}
            </span>
            <span className="block px-3 py-2.5">
              <span className="block text-sm font-medium text-white">{t.name}</span>
              {!strip && <span className="block text-xs text-slate-400 mt-0.5">{t.desc}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
