/**
 * Opens an uploaded resume. The file only comes with a valid login, so it is
 * fetched here instead of being linked: a PDF opens in a new tab, and a Word
 * document is downloaded.
 */

import toast from 'react-hot-toast';

export const openResumeFile = async (client, path, fileName) => {
  const isPdf = /\.pdf$/i.test(fileName);
  // Opened before waiting for the file, or the browser blocks it as a popup
  const tab = isPdf ? window.open('', '_blank') : null;
  try {
    const { data } = await client.get(path, { responseType: 'blob' });
    const url = URL.createObjectURL(data);
    if (tab) {
      tab.opener = null;
      tab.location.replace(url);
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch {
    tab?.close();
    toast.error('Could not open the file');
  }
};
