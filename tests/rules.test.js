import { createRequire } from 'module';
import { describe, expect, it } from 'vitest';
import { escapeHtml, searchJobs } from '../public/lib/rows.js';

const require = createRequire(import.meta.url);
const rules = require('../lib/jobs');
const { createStore } = require('../demo/store');

describe('shared rules', () => {
  it('only links to web addresses', () => {
    expect(rules.safeLink('https://example.com')).toBe('https://example.com');
    expect(rules.safeLink('javascript:alert(1)')).toBe('#');
  });
  it('sorts only by known columns', () => {
    expect(rules.sortKey('jobTitle')).toBe('jobTitle');
    expect(rules.sortKey('$where')).toBe('date');
  });
  it('covers whole months of the current year', () => {
    const range = rules.monthRange('12', new Date(2026, 4, 1));
    expect([range.$gte, range.$lt]).toEqual([new Date(2026, 11, 1), new Date(2027, 0, 1)]);
    expect(rules.monthRange('all')).toBeNull();
  });
  it('escapes text and searches without treating it as a pattern', () => {
    expect(escapeHtml('<img onerror="x">')).not.toContain('<');
    const jobs = [{ companyName: 'Big Acme' }, { companyName: 'Acme' }];
    expect(searchJobs(jobs, 'acme')[0].companyName).toBe('Acme');
    expect(searchJobs(jobs, '(')).toEqual([]);
  });
});

describe('demo store', () => {
  const memory = () => { const data = {}; return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } }; };

  it('adds, updates, archives, removes and remembers', () => {
    const storage = memory();
    const store = createStore(storage);
    const id = store.add({ companyName: 'New Co', jobTitle: 'Dev', 'reqs[]': ['aws'] });
    expect(store.list('today', 'date').map((j) => j.companyName)).toContain('New Co');
    store.update(id, { companyName: 'Renamed' });
    expect(createStore(storage).get(id).companyName).toBe('Renamed');
    store.archive([id]);
    expect(store.list('all', 'date').map((j) => j._id)).not.toContain(id);
    store.remove(id);
    expect(store.get(id)).toBeUndefined();
  });
  it('shows everything for "all months"', () => {
    expect(createStore(memory()).list('month', 'date', 'all').length).toBe(6);
  });
});
