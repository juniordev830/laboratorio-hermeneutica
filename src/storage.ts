import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { writeIfUnchanged } from './persist.ts';

export function useLocalState<T>(key: string, fallback: T, decode: (raw: string) => T): [T, Dispatch<SetStateAction<T>>, string] {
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
  const lastSaved = useRef({ key, value: initial.value, raw: initial.raw });
  const [error, setError] = useState(initial.error);
  useEffect(() => {
    if (initial.error) return;
    const saved = lastSaved.current;
    if (Object.is(saved.value, state)) return;
    try {
      const raw = JSON.stringify(state);
      if (saved.key !== key || !writeIfUnchanged(localStorage, key, saved.raw, raw)) {
        setError('Os dados locais mudaram em outra aba. Suas alterações ficaram nesta sessão. Exporte as fichas alteradas antes de recarregar.');
        return;
      }
      lastSaved.current = { key, value: state, raw };
      setError('');
    } catch {
      setError('O navegador impediu o armazenamento. As alterações podem se perder ao fechar a página.');
    }
  }, [key, state, initial]);
  return [state, setState, error];
}
