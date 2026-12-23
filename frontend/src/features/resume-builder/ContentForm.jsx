/**
 * ContentForm — the editing side of the resume builder.
 */

import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { newItem } from './templates';

function Field({ label, value, onChange, multiline, placeholder, className = '', maxLength = 300, type = 'text' }) {
  const props = { value, onChange: (e) => onChange(e.target.value), placeholder, maxLength };
  return (
    <label className={`block ${className}`}>
      <span className="form-label">{label}</span>
      {multiline
        ? <textarea {...props} maxLength={6000} rows={4} className="form-textarea" />
        : <input {...props} type={type} className="form-input" />}
    </label>
  );
}

const BULLETS = 'One point per line';

// Field: [key, label, options]
const LISTS = [
  {
    key: 'experience', title: 'Experience', add: 'Add job', name: (i) => i.role || i.company,
    fields: [
      ['role', 'Job title'], ['company', 'Company'],
      ['startDate', 'Start', { placeholder: 'Jan 2023', maxLength: 50 }], ['endDate', 'End', { placeholder: 'Present', maxLength: 50 }],
      ['location', 'Location', { wide: true }],
      ['description', 'What you did', { multiline: true, placeholder: BULLETS }],
    ],
  },
  {
    key: 'education', title: 'Education', add: 'Add education', name: (i) => i.degree || i.school,
    fields: [
      ['degree', 'Degree'], ['school', 'School or college'],
      ['startDate', 'Start', { maxLength: 50 }], ['endDate', 'End', { maxLength: 50 }],
      ['location', 'Location', { wide: true }],
      ['description', 'Details (optional)', { multiline: true, placeholder: BULLETS }],
    ],
  },
  {
    key: 'projects', title: 'Projects', add: 'Add project', name: (i) => i.name,
    fields: [
      ['name', 'Project name'], ['tech', 'Technologies'], ['link', 'Link', { wide: true }],
      ['description', 'Description', { multiline: true, placeholder: BULLETS }],
    ],
  },
  {
    key: 'skills', title: 'Skills', add: 'Add skill group', name: (i) => i.category || i.items,
    fields: [
      ['category', 'Group (optional)', { placeholder: 'Languages', wide: true }],
      ['items', 'Skills', { placeholder: 'JavaScript, Python, SQL', wide: true, maxLength: 2000 }],
    ],
  },
  {
    key: 'sections', title: 'More sections', add: 'Add section', name: (i) => i.title,
    fields: [
      ['title', 'Heading', { placeholder: 'Certifications, Languages, Awards...', wide: true }],
      ['content', 'Content', { multiline: true, placeholder: BULLETS }],
    ],
  },
];

function Panel({ title, count, defaultOpen, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = open ? ChevronUp : ChevronDown;
  return (
    <section className="card">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="w-full flex items-center justify-between p-5">
        <span className="font-semibold text-white">
          {title} {count > 0 && <span className="text-slate-500 font-normal text-sm">({count})</span>}
        </span>
        <Icon className="w-4 h-4 text-slate-500" />
      </button>
      {open && <div className="px-5 pb-5 space-y-4">{children}</div>}
    </section>
  );
}

function IconButton({ icon: Icon, label, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-hover disabled:opacity-30" {...props}>
      <Icon className="w-4 h-4" />
    </button>
  );
}

export default function ContentForm({ content, onChange }) {
  const set = (key, value) => onChange((prev) => ({ ...prev, [key]: value }));
  const setItems = (key, update) => onChange((prev) => ({ ...prev, [key]: update(prev[key]) }));
  const setItem = (key, index, field, value) =>
    setItems(key, (items) => items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  const move = (key, index, by) => setItems(key, (items) => {
    const next = [...items];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    return next;
  });

  return (
    <div className="space-y-4">
      <Panel title="Personal details" defaultOpen>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Full name" value={content.fullName} onChange={(v) => set('fullName', v)} maxLength={100} />
          <Field label="Headline" value={content.headline} onChange={(v) => set('headline', v)} placeholder="Frontend Developer" />
          <Field label="Email" type="email" value={content.email} onChange={(v) => set('email', v)} maxLength={200} />
          <Field label="Phone" type="tel" value={content.phone} onChange={(v) => set('phone', v)} maxLength={50} />
          <Field label="Location" value={content.location} onChange={(v) => set('location', v)} className="sm:col-span-2" />
        </div>
        {content.links.map((link, i) => (
          <div key={i} className="flex items-end gap-2">
            <Field label="Link name" value={link.label} onChange={(v) => setItem('links', i, 'label', v)} placeholder="LinkedIn" className="w-1/3" maxLength={100} />
            <Field label="Address" value={link.url} onChange={(v) => setItem('links', i, 'url', v)} placeholder="linkedin.com/in/you" className="flex-1" />
            <div className="pb-2"><IconButton icon={Trash2} label="Remove link" onClick={() => setItems('links', (l) => l.filter((_, n) => n !== i))} /></div>
          </div>
        ))}
        {content.links.length < 8 && (
          <button type="button" onClick={() => setItems('links', (l) => [...l, newItem('links')])} className="btn-ghost text-sm">
            <Plus className="w-4 h-4" /> Add link
          </button>
        )}
      </Panel>

      <Panel title="Summary" defaultOpen>
        <Field label="Two or three sentences about you" multiline value={content.summary} onChange={(v) => set('summary', v)} />
      </Panel>

      {LISTS.map(({ key, title, add, name, fields }) => (
        <Panel key={key} title={title} count={content[key].length} defaultOpen={key === 'experience' || content[key].length > 0}>
          {content[key].map((item, i) => (
            <div key={i} className="rounded-xl border border-surface-border bg-surface p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-300 truncate">{name(item) || `${title} ${i + 1}`}</p>
                <div className="flex flex-shrink-0">
                  <IconButton icon={ArrowUp} label="Move up" disabled={i === 0} onClick={() => move(key, i, -1)} />
                  <IconButton icon={ArrowDown} label="Move down" disabled={i === content[key].length - 1} onClick={() => move(key, i, 1)} />
                  <IconButton icon={Trash2} label="Remove" onClick={() => setItems(key, (items) => items.filter((_, n) => n !== i))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {fields.map(([field, label, { wide, ...options } = {}]) => (
                  <Field
                    key={field} label={label} value={item[field]} {...options}
                    onChange={(v) => setItem(key, i, field, v)}
                    className={wide || options.multiline ? 'col-span-2' : 'col-span-2 sm:col-span-1'}
                  />
                ))}
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setItems(key, (items) => [...items, newItem(key)])} className="btn-secondary text-sm">
            <Plus className="w-4 h-4" /> {add}
          </button>
        </Panel>
      ))}
    </div>
  );
}
