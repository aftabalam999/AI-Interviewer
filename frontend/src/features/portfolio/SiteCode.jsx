/**
 * SiteCode — shows the website's code, to copy or to download.
 */

import { useState } from 'react';
import { Copy, Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import motion from './motion.js?raw';

const README = `This is your portfolio website.

Open index.html in a browser to see it.
To change texts, edit index.html. To change colours and sizes, edit style.css.
script.js makes the page move.

To put it online for free, upload all files to one of these:
- Netlify Drop: https://app.netlify.com/drop
- GitHub Pages: https://pages.github.com
`;

const SCRIPT = `${motion.replace('export function', 'function')}
startMotion(document.querySelector('.site'));
`;

export default function SiteCode({ site, fileName }) {
  const [file, setFile] = useState('index.html');
  const [zipping, setZipping] = useState(false);
  const files = { 'index.html': site.html, 'style.css': site.css, 'script.js': SCRIPT };

  const copy = () => navigator.clipboard.writeText(files[file])
    .then(() => toast.success(`${file} copied`), () => toast.error('Could not copy the code'));

  const download = async () => {
    setZipping(true);
    try {
      const { strToU8, zipSync } = await import('fflate');
      const zip = zipSync(Object.fromEntries(
        Object.entries({ ...files, 'README.txt': README }).map(([name, text]) => [name, strToU8(text)])
      ));
      const url = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileName}.zip`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      console.error(err);
      toast.error('Could not create the download');
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="bg-[#0d1117]">
      <div className="flex flex-wrap items-center gap-2 p-3 border-b border-surface-border">
        {Object.keys(files).map((name) => (
          <button
            key={name} onClick={() => setFile(name)} aria-pressed={file === name}
            className={`px-3 py-1.5 rounded-lg text-sm font-mono ${file === name ? 'bg-surface-hover text-white' : 'text-slate-400 hover:text-white'}`}
          >
            {name}
          </button>
        ))}
        <div className="flex gap-2 ml-auto">
          <button onClick={copy} className="btn-ghost text-sm py-1.5 px-3"><Copy className="w-4 h-4" /> Copy</button>
          <button onClick={download} disabled={zipping} className="btn-primary text-sm py-1.5 px-3">
            {zipping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download
          </button>
        </div>
      </div>
      <pre tabIndex={0} aria-label={`Code of ${file}`} className="p-4 text-xs leading-relaxed text-slate-300 overflow-auto h-[68vh]"><code>{files[file]}</code></pre>
    </div>
  );
}
