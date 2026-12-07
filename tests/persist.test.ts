import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeIfUnchanged } from '../src/persist.ts';

test('does not replace data saved from another tab', () => {
  const cache = new Map([['study', 'newer']]);
  const storage = {
    getItem: (key: string) => cache.get(key) ?? null,
    setItem: (key: string, value: string) => cache.set(key, value),
  };
  assert.equal(writeIfUnchanged(storage, 'study', 'original', 'mine'), false);
  assert.equal(cache.get('study'), 'newer');
  assert.equal(writeIfUnchanged(storage, 'study', 'newer', 'mine'), true);
  assert.equal(cache.get('study'), 'mine');
});

test('distinguishes missing storage from an empty saved collection', () => {
  const cache = new Map<string, string>();
  const storage = {
    getItem: (key: string) => cache.get(key) ?? null,
    setItem: (key: string, value: string) => cache.set(key, value),
  };
  assert.equal(writeIfUnchanged(storage, 'study', '[]', 'mine'), false);
  assert.equal(cache.has('study'), false);
  assert.equal(writeIfUnchanged(storage, 'study', null, 'mine'), true);
});
