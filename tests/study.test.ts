import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blankStudy, canExportStudy, examples, exportStudyReferences, exportStudy, fields, findStudies, parseSavedStudies, studyChanged, validate } from '../src/study.ts';

test('busca une termos da passagem e do conteúdo', () => {
  const lesson = { ...blankStudy(), passage: 'João 15:1–8', observation: 'Oração e unidade' };
  const other = { ...blankStudy(), passage: 'Efésios 4:1–6', observation: 'Oração' };
  assert.deepEqual(findStudies([lesson, other], 'joao oracao'), [lesson]);
  assert.deepEqual(findStudies([lesson, other], ''), [other, lesson]);
});

test('carrega fichas existentes e detecta registros incompletos e IDs duplicados', () => {
  const study = examples[0].study;
  assert.deepEqual(parseSavedStudies(JSON.stringify([study])), [study]);
  for (const raw of ['{}', '[null]', JSON.stringify([study, study]), JSON.stringify([{ ...study, observation: 123 }])]) {
    assert.throws(() => parseSavedStudies(raw), /Formato inválido/);
  }
});

test('uma ficha exige passagem e observação separada', () => {
  assert.match(validate(blankStudy()), /passagem/);
  assert.match(validate({ ...blankStudy(), passage: 'João 15', hypothesis: 'Interpretação' }), /observação/);
});
test('valida tamanho de entrada e gênero', () => {
  const study = { ...examples[0].study };
  assert.match(validate({ ...study, observation: 'a'.repeat(6001) }), /6.000/);
  assert.match(validate({ ...study, passage: 'a'.repeat(121) }), /passagem/);
});
test('exporta observação, interpretação e aplicação em seções na ordem da ficha', () => {
  const text = exportStudy(examples[0].study);
  assert.match(text, /# Estudo de João 15:1–8/);
  assert.match(text, /Observação textual[\s\S]+Hipótese interpretativa[\s\S]+Aplicação/);
  assert.equal(text.split('\n## ').length, fields.length + 1);
});
test('exemplos têm perguntas, comentários e fichas completas', () => {
  assert.equal(new Set(examples.map(example => example.study.id)).size, examples.length);
  for (const example of examples) {
    assert.equal(validate(example.study), '');
    assert.ok(example.prompt && example.guide);
  }
});

test('detecta alterações em todos os campos editáveis e ignora edição desfeita', () => {
  const original = examples[0].study;
  assert.equal(studyChanged({ ...original }, original), false);
  assert.equal(studyChanged({ ...original, passage: original.passage + ' ' }, original), true);
  assert.equal(studyChanged({ ...original, genre: 'Carta' }, original), true);
  for (const [key] of fields) {
    const draft = { ...original, [key]: original[key] + ' anotação' };
    assert.equal(studyChanged(draft, original), true);
    assert.equal(studyChanged({ ...draft, [key]: original[key] }, original), false);
  }
});

test('filtra fichas sem hipótese ou aplicação, combinando a busca e preservando a ordem', () => {
  const complete = { ...examples[0].study, id: 'complete' };
  const missingHypothesis = { ...complete, id: 'hypothesis', hypothesis: ' \n ' };
  const missingApplication = { ...complete, id: 'application', application: '' };
  const other = { ...examples[1].study, questions: '', application: '' };
  const studies = [complete, missingHypothesis, missingApplication, other];
  const snapshot = JSON.stringify(studies);

  assert.deepEqual(findStudies(studies, 'joao', true), [missingApplication, missingHypothesis]);
  assert.deepEqual(findStudies(studies, '', true), [other, missingApplication, missingHypothesis]);
  assert.deepEqual(findStudies(studies, 'joao', false), [missingApplication, missingHypothesis, complete]);
  assert.equal(JSON.stringify(studies), snapshot);
});

test('exporta notas de rascunho mesmo sem passagem ou observação e não muda a ficha', () => {
  const draft = { ...blankStudy(), passage: '  ', questions: 'Ainda falta conferir o contexto.' };
  const previous = { ...draft };
  assert.notEqual(validate(draft), '');
  assert.equal(canExportStudy(draft), true);
  assert.match(exportStudy(draft), /^# Rascunho de estudo\n/);
  assert.match(exportStudy(draft), /## Perguntas de interpretação\n\nAinda falta conferir o contexto\./);
  assert.deepEqual(draft, previous);
  assert.equal(canExportStudy({ ...blankStudy(), passage: 'João 15' }), true);
  assert.equal(canExportStudy({ ...blankStudy(), genre: 'Carta', hypothesis: ' \n ' }), false);
  assert.equal(canExportStudy(blankStudy()), false);
});

test('combina o gênero literário da ficha com busca e revisão', () => {
  const base = { ...blankStudy(), passage: 'Ficha fictícia', observation: 'Palavra de teste' };
  const poem = { ...base, id: 'poema', genre: 'Poesia' as const };
  const narrative = { ...base, id: 'narrativa', genre: 'Narrativa' as const };
  const done = { ...poem, id: 'pronta', hypothesis: 'Leitura', application: 'Aplicação' };
  const entries = [narrative, poem, done];
  assert.deepEqual(findStudies(entries, 'palavra', true, 'Poesia'), [poem]);
  assert.deepEqual(findStudies(entries, 'palavra', false), [done, poem, narrative]);
});

test('exporta somente referências visíveis em ordem, sem conteúdo das fichas', () => {
  const first = { ...examples[0].study, passage: ' João 15:1–8\n  (recorte) ', observation: 'observação privada' };
  const second = examples[1].study;
  const visible = findStudies([first, second], '', false, 'Evangelho');
  assert.equal(exportStudyReferences(visible), 'João 15:1–8 (recorte)\n');
  assert.equal(exportStudyReferences([second, first]), 'Efésios 4:1–6\nJoão 15:1–8 (recorte)\n');
  assert.equal(exportStudyReferences([]), '');
});

test('rejects invalid persisted Unicode, missing required content and oversized collections', () => {
  const study = examples[0].study;
  for (const invalid of [{...study, observation: '\ud800'}, {...study, passage: ''}, {...study, questions: 'x'.repeat(6001)}]) {
    assert.throws(() => parseSavedStudies(JSON.stringify([invalid])), /Formato inválido/);
  }
  assert.throws(() => parseSavedStudies(' '.repeat(2_000_001)), /Formato inválido/);
});
