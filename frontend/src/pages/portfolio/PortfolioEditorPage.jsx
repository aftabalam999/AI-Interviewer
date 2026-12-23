import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, ExternalLink, Globe, Loader2, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { portfolioAPI } from '@/services/api';
import SaveStatus from '@/components/SaveStatus';
import useAutosave from '@/hooks/useAutosave';
import ContentForm from '@/features/resume-builder/ContentForm';
import SiteCode from '@/features/portfolio/SiteCode';
import SitePreview from '@/features/portfolio/SitePreview';
import TemplatePicker from '@/features/portfolio/TemplatePicker';
import { buildSite } from '@/features/portfolio/buildSite';
import { SITE_COLORS, THEMES, resolveTheme } from '@/features/portfolio/themes';

const VISIBILITY = [['showEmail', 'Email'], ['showPhone', 'Phone number'], ['showPhoto', 'Google profile photo']];

export default function PortfolioEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('edit'); // 'edit' | 'preview' | 'code'; large screens always show the form
  const [allTemplates, setAllTemplates] = useState(false);
  const [photo, setPhoto] = useState(null);
  // The address and publishing are saved by their own buttons, never automatically
  const [site, setSite] = useState(null); // { slug, published }
  const [slugInput, setSlugInput] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async (portfolioId) => {
    const { data } = await portfolioAPI.getById(portfolioId);
    const { theme, accentColor, content, showEmail, showPhone, showPhoto, slug, published } = data.portfolio;
    setPhoto(data.photo);
    setSite({ slug, published });
    setSlugInput(slug);
    return { theme: resolveTheme(theme), accentColor, content, showEmail, showPhone, showPhoto };
  }, []);

  const { record, change, save, saveState } = useAutosave({
    id,
    load,
    save: portfolioAPI.update,
    onLoadError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to open the portfolio');
      navigate('/portfolio', { replace: true });
    },
  });

  const updateSite = async (changes, message) => {
    setUpdating(true);
    try {
      if (!(await save())) return; // publish what is on screen, not an older version
      const { data: { portfolio } } = await portfolioAPI.update(id, changes);
      setSite({ slug: portfolio.slug, published: portfolio.published });
      setSlugInput(portfolio.slug);
      toast.success(message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update the portfolio');
    } finally {
      setUpdating(false);
    }
  };

  const pickTemplate = (template) => {
    change((current) => {
      // A template brings its own colour, unless the owner chose another one
      const ownColor = THEMES.find((t) => t.id === current.theme).color !== current.accentColor;
      return { theme: template.id, accentColor: ownColor ? current.accentColor : template.color };
    });
    setAllTemplates(false);
    setTab((open) => (open === 'edit' ? 'preview' : open)); // small screens show one of the two
  };

  // Contains only what visitors may see
  const website = useMemo(() => record && buildSite({
    content: {
      ...record.content,
      email: record.showEmail ? record.content.email : '',
      phone: record.showPhone ? record.content.phone : '',
    },
    theme: record.theme,
    accentColor: record.accentColor,
    photo: record.showPhoto ? photo : null,
  }), [record, photo]);

  if (!record || !site) {
    return <div className="flex justify-center py-32"><Loader2 className="w-8 h-8 animate-spin text-brand-400" /></div>;
  }

  const publicUrl = `${window.location.origin}/p/${site.slug}`;
  const copyLink = () => navigator.clipboard.writeText(publicUrl)
    .then(() => toast.success('Link copied'), () => toast.error('Could not copy the link'));

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/portfolio" className="btn-ghost p-2" aria-label="Back to Portfolio"><ArrowLeft className="w-4 h-4" /></Link>
        <span className={`badge ${site.published ? 'badge-success' : 'badge-slate'}`}>{site.published ? 'Public' : 'Private'}</span>
        <SaveStatus state={saveState} />
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <button onClick={save} disabled={saveState !== 'unsaved'} className="btn-secondary disabled:opacity-40"><Save className="w-4 h-4" /> Save</button>
          {site.published ? (
            <button onClick={() => updateSite({ published: false }, 'Your portfolio is private now')} disabled={updating} className="btn-secondary"><Lock className="w-4 h-4" /> Make Private</button>
          ) : (
            <button onClick={() => updateSite({ published: true }, 'Your portfolio is live')} disabled={updating} className="btn-primary">
              {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />} Publish
            </button>
          )}
        </div>
      </div>

      <div className="card p-5 space-y-5">
        <form
          onSubmit={(e) => { e.preventDefault(); updateSite({ slug: slugInput }, 'Address updated'); }}
          className="flex flex-wrap items-end gap-3"
        >
          <label className="flex-1 basis-64 min-w-0">
            <span className="form-label">Address <span className="text-slate-500 font-normal break-all">{window.location.origin}/p/</span></span>
            <input
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value.toLowerCase().replace(/[\s_]+/g, '-'))}
              minLength={3} maxLength={40} required className="form-input"
            />
          </label>
          {slugInput !== site.slug && <button type="submit" disabled={updating} className="btn-secondary">Save Address</button>}
          {site.published && (
            <>
              <button type="button" onClick={copyLink} className="btn-secondary"><Copy className="w-4 h-4" /> Copy Link</button>
              <a href={publicUrl} target="_blank" rel="noreferrer" className="btn-secondary"><ExternalLink className="w-4 h-4" /> Open</a>
            </>
          )}
        </form>
        {site.published && slugInput !== site.slug && <p className="text-xs text-amber-400">Links you already shared will stop working after this change.</p>}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-surface-border pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Colour">
            {SITE_COLORS.map((color) => (
              <button
                key={color} onClick={() => change({ accentColor: color })} aria-label={`Colour ${color}`} aria-pressed={record.accentColor === color}
                style={{ backgroundColor: color }} className={`w-7 h-7 rounded-full border-2 ${record.accentColor === color ? 'border-white' : 'border-transparent'}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300" role="group" aria-label="Visible to everyone">
            <span className="text-slate-500">Show:</span>
            {VISIBILITY.filter(([key]) => key !== 'showPhoto' || photo).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={record[key]} onChange={(e) => change({ [key]: e.target.checked })} className="w-4 h-4 accent-brand-500" /> {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-white">Templates</h3>
            <p className="text-sm text-slate-400">Click one to see your website in it. Your text stays the same.</p>
          </div>
          <button onClick={() => setAllTemplates((all) => !all)} aria-expanded={allTemplates} className="btn-ghost text-sm flex-shrink-0">
            {allTemplates ? 'Show less' : `See all ${THEMES.length}`}
          </button>
        </div>
        <TemplatePicker value={record.theme} onPick={pickTemplate} strip={!allTemplates} />
      </div>

      <div className="flex gap-2">
        {[['edit', 'Edit'], ['preview', 'Preview'], ['code', 'Code']].map(([key, label]) => {
          // On large screens the form is always visible, so "Edit" is not needed there
          const active = tab === key;
          const activeLarge = key === 'preview' && tab === 'edit';
          return (
            <button
              key={key} onClick={() => setTab(key)} aria-pressed={active}
              className={`flex-1 lg:flex-none ${key === 'edit' ? 'lg:hidden' : ''} ${active ? 'btn-primary' : `btn-secondary ${activeLarge ? 'lg:border-brand-500 lg:text-white' : ''}`}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 items-start">
        <div className={tab === 'edit' ? '' : 'hidden lg:block'}>
          <ContentForm content={record.content} onChange={(update) => change((prev) => ({ content: update(prev.content) }))} />
        </div>
        <div className={`min-w-0 rounded-xl overflow-hidden border border-surface-border lg:sticky lg:top-0 ${tab === 'edit' ? 'hidden lg:block' : ''}`}>
          {tab === 'code' ? <SiteCode site={website} fileName={site.slug} /> : <SitePreview site={website} />}
        </div>
      </div>
    </div>
  );
}
