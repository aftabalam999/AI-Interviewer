import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { portfolioAPI } from '@/services/api';
import { buildSite } from '@/features/portfolio/buildSite';
import { startMotion } from '@/features/portfolio/motion';

// A shadow root keeps the website's styles and ours apart
function Website({ portfolio }) {
  const host = useRef(null);
  useEffect(() => {
    const { body, css, fonts } = buildSite(portfolio); // escapes everything the owner typed
    const root = host.current.shadowRoot || host.current.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${css}</style>${body}`;

    // Browsers ignore font files declared inside a shadow root
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fonts;
    document.head.append(link);

    const stop = startMotion(root.querySelector('.site'));
    return () => {
      stop();
      link.remove();
    };
  }, [portfolio]);
  return <div ref={host} />;
}

export default function PublicPortfolioPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    const previousTitle = document.title;
    let cancelled = false;
    portfolioAPI.getPublic(slug)
      .then(({ data: { portfolio } }) => {
        if (cancelled) return;
        const { fullName, headline } = portfolio.content;
        document.title = [fullName, headline].filter(Boolean).join(' – ') || 'Portfolio';
        setState({ status: 'ready', portfolio });
      })
      .catch((err) => {
        if (!cancelled) setState({ status: err.response?.status === 404 ? 'missing' : 'error' });
      });
    return () => {
      cancelled = true;
      document.title = previousTitle;
    };
  }, [slug]);

  if (state.status === 'ready') {
    return (
      <>
        <Website portfolio={state.portfolio} />
        <p className="bg-surface text-slate-500 text-xs text-center py-3">
          Made with <Link to="/" className="underline">InterviewAI</Link>
        </p>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center gap-4 p-6 text-center">
      {state.status === 'loading' ? <Loader2 className="w-8 h-8 animate-spin text-brand-400" aria-label="Loading" /> : (
        <>
          <h1 className="text-2xl font-display font-bold text-white">
            {state.status === 'missing' ? 'This portfolio is not available' : 'The portfolio could not be loaded'}
          </h1>
          <p className="text-slate-400">
            {state.status === 'missing' ? 'The address may be wrong, or the owner has made it private.' : 'Please try again in a moment.'}
          </p>
          <Link to="/" className="btn-secondary">Go to InterviewAI</Link>
        </>
      )}
    </div>
  );
}
