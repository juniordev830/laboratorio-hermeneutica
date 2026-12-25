import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { download } from './download.ts';
import { MAX_STORAGE_BYTES, blankStudy, canExportStudy, examples, exportStudy, exportStudyReferences, fields, findStudies, genres, parseSavedStudies, studyChanged, validate } from './study.ts';
import type { Genre, Study } from './study.ts';
import { useLocalState } from './storage.ts';

export default function App() {
  const [studies, setStudies, storageError, pendingPersistence] = useLocalState<Study[]>('hermeneutica-v1', [], parseSavedStudies);
  const [draft, setDraft] = useState(blankStudy);
  const [originalDraft, setOriginalDraft] = useState(draft);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [template, setTemplate] = useState('');
  const [query, setQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<Genre | ''>('');
  const [needsReview, setNeedsReview] = useState(false);
  const editorRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const restoreAttempt = useRef(0);
  const visibleStudies = findStudies(studies, query, needsReview, genreFilter);

  const changed = studyChanged(draft, originalDraft);
  const warnOnExit = changed || pendingPersistence;

  useEffect(() => {
    if (!warnOnExit) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [warnOnExit]);

  function loadDraft(study: Study) {
    setDraft(study);
    setOriginalDraft(study);
    setError('');
    setStatus('');
  }

  function openStudy(study: Study): boolean {
    if (changed && !window.confirm('Descartar as alterações não salvas desta ficha?')) return false;
    loadDraft(study);
    editorRef.current?.focus({ preventScroll: true });
    editorRef.current?.scrollIntoView({ block: 'start' });
    return true;
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const issue = validate(draft);
    if (issue) { setError(issue); setStatus(''); return; }
    const saved = { ...draft, id: draft.id || crypto.randomUUID(), passage: draft.passage.trim() };
    const next = [...studies.filter(study => study.id !== saved.id), saved];
    try { parseSavedStudies(JSON.stringify(next)); } catch { setError('Limite de estudos atingido ou ficha inválida. Exporte o rascunho.'); setStatus(''); return; }
    setStudies(next);
    loadDraft(saved);
    setStatus('Estudo salvo.');
  }

  async function restore(file: File | undefined) {
    const attempt = ++restoreAttempt.current;
    if (!file) return;
    try {
      if (file.size > MAX_STORAGE_BYTES) throw new Error();
      const next = parseSavedStudies(new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()));
      if (attempt !== restoreAttempt.current) return;
      if (!window.confirm('Substituir todos os estudos salvos por este backup e descartar a ficha atual, inclusive alterações não salvas? Exporte antes a coleção e o rascunho.')) return;
      setStudies(next);
      loadDraft(blankStudy());
      setStatus('Backup restaurado.');
    } catch {
      if (attempt === restoreAttempt.current) setError('Backup inválido. Nenhum estudo foi substituído.');
    }
  }

  return <div className="split">
    <section ref={editorRef} className="panel stack" id="ficha" tabIndex={-1} aria-labelledby="ficha-titulo">
      <div className="row between"><h2 id="ficha-titulo">Ficha de estudo</h2><button onClick={() => openStudy(blankStudy())}>Nova ficha</button></div>
      <form className="form" onSubmit={save}>
        <div className="two collapse">
          <label>Passagem<input value={draft.passage} onChange={e => setDraft({ ...draft, passage: e.target.value })} required maxLength={120} placeholder="João 15:1–8" /></label>
          <label>Gênero literário<select value={draft.genre} onChange={e => setDraft({ ...draft, genre: e.target.value as Genre })}>{genres.map(genre => <option key={genre}>{genre}</option>)}</select></label>
        </div>
        {fields.map(([key, label, guide], i) => <label className={key === 'observation' || key === 'hypothesis' || key === 'application' ? 'study-key' : ''} key={key}>
          {label}<small id={'field-guide-' + i}>{guide}</small>
          <textarea value={draft[key]} required={key === 'observation'} maxLength={6000}
            aria-describedby={'field-guide-' + i} onChange={event => setDraft({ ...draft, [key]: event.target.value })} />
        </label>)}
        {changed && <p className="muted">Alterações ainda não salvas.</p>}
        {(error || storageError) && <p role="alert" className="error">{error || storageError}</p>}
        {status && <p role="status">{storageError ? 'Estudo disponível nesta sessão.' : pendingPersistence ? 'Gravação pendente.' : status}</p>}
        <div className="row">
          <button className="primary">Salvar estudo</button>
          <button type="button" disabled={!canExportStudy(draft)} onClick={() => download('estudo-biblico.md', exportStudy(draft), 'text/markdown')}>Exportar Markdown</button>
        </div>
      </form>
    </section>
    <aside className="stack">
      <section className="panel stack" id="exemplos" tabIndex={-1}>
        <h2>Exemplos comentados</h2>
        <ul className="list">{examples.map(({ study, prompt, guide }) => <li className="subtle" key={study.id}>
          <details>
            <summary>{study.passage} · {study.genre}</summary>
            <div className="stack">
              <p><strong>Exercício.</strong> {prompt}</p>
              <p><strong>Comentário.</strong> {guide}</p>
              <p><strong>Observação de exemplo.</strong> {study.observation}</p>
              <p><strong>Hipótese de exemplo.</strong> {study.hypothesis}</p>
              {template === study.id ? <div className="row">
                <button className="primary" onClick={() => { if (openStudy({ ...study, id: '' })) setTemplate(''); }}>Carregar na ficha</button>
                <button onClick={() => setTemplate('')}>Cancelar</button>
              </div> : <button onClick={() => setTemplate(study.id)}>Usar exemplo</button>}
              {template === study.id && <small>Carregar substitui o preenchimento atual da ficha.</small>}
            </div>
          </details>
        </li>)}</ul>
      </section>
      <section className="panel stack" id="estudos" tabIndex={-1}>
        <h2>Estudos salvos</h2>
        <button type="button" onClick={() => download('estudos-backup.json', JSON.stringify(studies), 'application/json')}>Exportar backup JSON</button>
        <label>Restaurar backup JSON<input type="file" accept=".json,application/json" onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          void restore(file);
        }} /></label>
        {!studies.length && <p className="muted">Seus estudos aparecem aqui após salvar.</p>}
        {studies.length > 0 && <>
          <div className="row">
            <label>Pesquisar estudos<input ref={searchRef} type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
            {query !== '' && <button type="button" className="quiet" onClick={() => {
              setQuery('');
              searchRef.current?.focus();
            }}>Limpar pesquisa</button>}
          </div>
          <label>Filtrar gênero literário
            <select value={genreFilter} onChange={event => setGenreFilter(event.target.value as Genre | '')}>
              <option value="">Todos os gêneros</option>
              {genres.map(genre => <option key={genre}>{genre}</option>)}
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={needsReview}
            onChange={event => setNeedsReview(event.target.checked)} />
            Só fichas sem hipótese ou aplicação</label>
          <button type="button" disabled={!visibleStudies.length} onClick={() =>
            download('referencias-dos-estudos.txt', exportStudyReferences(visibleStudies))}>Exportar só referências exibidas</button>
          <p className="muted" role="status">{visibleStudies.length
            ? visibleStudies.length + ' de ' + studies.length + ' fichas exibidas.'
            : needsReview ? 'Nenhuma ficha a revisar para os filtros atuais.' : 'Nenhum estudo corresponde aos filtros atuais.'}</p>
        </>}
        <ul className="list">{visibleStudies.map(study => <li key={study.id}><button className="selection" onClick={() => openStudy(study)}>{study.passage} · {study.genre}</button></li>)}</ul>
      </section>
    </aside>
  </div>;
}
