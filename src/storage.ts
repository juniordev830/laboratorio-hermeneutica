import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { writeIfUnchanged } from './persist.ts';

export function useLocalState<T>(key: string, fallback: T, decode: (raw: string) => T): [T, Dispatch<SetStateAction<T>>, string, boolean] {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return { value: raw === null ? fallback : decode(raw), error: '', raw };
    } catch {
      return {
        value: fallback, raw: null,
        error: 'Não foi possível abrir os dados locais. Os registros originais serão preservados e as alterações ficarão nesta sessão.',
      };
    }
  });
  const [state, setState] = useState(initial.value);
  const [saved, setSaved] = useState({ key, value: initial.value, raw: initial.raw });
  const pendingPersistence = !Object.is(saved.value, state);
  const [error, setError] = useState(initial.error);
  useEffect(() => {
    if (initial.error || !pendingPersistence) return;
    if (!navigator.locks) {
      setError('Navegador sem Web Locks: armazenamento protegido indisponível. Exporte a sessão antes de sair.');
      return;
    }
    let cancelled = false;
    void navigator.locks.request(key, () => {
      if (cancelled) return;
      const raw = JSON.stringify(state);
      decode(raw);
      if (saved.key !== key || !writeIfUnchanged(localStorage, key, saved.raw, raw)) {
        setError('Os dados locais mudaram em outra aba. Suas alterações ficaram nesta sessão. Exporte as fichas alteradas antes de recarregar.');
        return;
      }
      setSaved({ key, value: state, raw });
      setError('');
    }).catch(() => {
      if (!cancelled) setError('O navegador impediu o armazenamento ou o limite foi atingido. Exporte os estudos antes de sair.');
    });
    return () => { cancelled = true; };
  }, [key, state, saved, initial, pendingPersistence, decode]);
  return [state, setState, error, pendingPersistence];
}
