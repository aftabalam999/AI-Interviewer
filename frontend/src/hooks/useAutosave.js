/**
 * hooks/useAutosave.js — loads a record, tracks edits and saves them.
 *
 * Saves every 20 seconds, on save(), and when leaving the page. `load` and
 * `save` must be stable functions (defined outside the component, or memoised).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

// Rare enough to stay far below the API rate limit during a long edit
const AUTOSAVE_MS = 20_000;

export default function useAutosave({ id, load, save: send, onLoadError }) {
  const [record, setRecord] = useState(null);
  const [saveState, setSaveState] = useState('saved'); // 'saved' | 'unsaved' | 'saving'
  const latest = useRef(null);  // what is on screen
  const savedAs = useRef(null); // what the server has
  const running = useRef(Promise.resolve());
  const handleLoadError = useRef(onLoadError);
  handleLoadError.current = onLoadError;

  useEffect(() => {
    let cancelled = false;
    load(id)
      .then((loaded) => {
        if (cancelled) return;
        latest.current = loaded;
        savedAs.current = loaded;
        setRecord(loaded);
      })
      .catch((err) => { if (!cancelled) handleLoadError.current(err); });
    return () => { cancelled = true; };
  }, [id, load]);

  /** change({ field: value }) or change((current) => ({ field: value })) */
  const change = useCallback((update) => {
    const changes = typeof update === 'function' ? update(latest.current) : update;
    latest.current = { ...latest.current, ...changes };
    setRecord(latest.current);
    setSaveState('unsaved');
  }, []);

  const saveNow = useCallback(async () => {
    const snapshot = latest.current;
    if (!snapshot || snapshot === savedAs.current) return true;
    setSaveState('saving');
    try {
      await send(id, snapshot);
      savedAs.current = snapshot;
      setSaveState(latest.current === snapshot ? 'saved' : 'unsaved');
      return true;
    } catch (err) {
      setSaveState('unsaved');
      toast.error(err.response?.data?.message || 'Could not save. Your changes are still on this page.', { id: 'save-error' });
      return false;
    }
  }, [id, send]);

  // One save at a time: on a slow connection an older save could otherwise
  // arrive last and overwrite a newer one
  const save = useCallback(() => {
    running.current = running.current.then(saveNow);
    return running.current;
  }, [saveNow]);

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

  return { record, change, save, saveState, latest };
}
