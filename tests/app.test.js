import { createRequire } from 'module';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { fakeCollection } from './helpers.js';

const require = createRequire(import.meta.url);
const JobHunt = require('../models/jobHunt');
const { createApp } = require('../app');

const ID = '0123456789abcdef01234567';
let server, base, rows, cookie;

const call = (path, options = {}) => fetch(base + path, { redirect: 'manual', ...options, headers: { cookie: cookie || '', ...options.headers } });
const form = (body) => ({ method: 'POST', body: new URLSearchParams(body) });

beforeAll(async () => {
  process.env.USERNAME = 'tester';
  process.env.PASSWORD = 'test-only';
  server = createApp({ secret: 'test-secret' }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterAll(() => server.close());
beforeEach(() => {
  cookie = '';
  rows = [{ _id: ID, companyName: 'Acme', jobTitle: 'Engineer', acts: 'applied', date: new Date(), jobLink: 'javascript:alert(1)', notes: '<script>x</script>\nsecond' }];
  JobHunt.collection = fakeCollection(rows);
});

const signIn = async () => {
  const res = await call('/login', form({ username: 'tester', password: 'test-only' }));
  cookie = res.headers.get('set-cookie').split(';')[0];
};

describe('login', () => {
  it('does not put credentials on the page', async () => {
    const html = await (await call('/login')).text();
    expect(html).not.toContain('test-only');
    expect(html).toContain('type="password"');
  });
  it('rejects a wrong password', async () => {
    const res = await call('/login', form({ username: 'tester', password: 'nope' }));
    expect(res.headers.get('location')).toBe('/login');
    expect(res.headers.get('set-cookie')).toBeNull();
  });
  it('rejects a made-up cookie', async () => {
    cookie = 'authenticated=true';
    expect((await call('/list')).headers.get('location')).toBe('/login');
    expect((await call('/api/typeAhead')).status).toBe(401);
  });
  it('protects the API', async () => {
    expect((await call('/api/month/all')).status).toBe(401);
    const res = await call('/api/archive', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([ID]) });
    expect(res.status).toBe(401);
    expect(rows[0].acts).toBe('applied');
  });
  it('lets the right password in, and out again', async () => {
    await signIn();
    expect((await call('/list')).status).toBe(200);
    expect((await call('/logout')).headers.get('location')).toBe('/login');
  });
});

describe('jobs', () => {
  beforeEach(signIn);

  it('shows pages without running anything typed into a job', async () => {
    for (const path of ['/', '/list', '/list/sort/companyName', '/add', `/edit?id=${ID}`]) {
      expect((await call(path)).status).toBe(200);
    }
    const home = await (await call('/')).text();
    expect(home).not.toContain('<script>x</script>');
    expect(home).not.toContain('javascript:alert');
  });
  it('adds, edits and deletes', async () => {
    await call('/doadd', form({ companyName: 'Globex', jobTitle: 'Dev', acts: 'applied', 'reqs[]': 'nodejs' }));
    expect(rows).toHaveLength(2);
    expect(rows[1].reqs).toEqual(['nodejs']);
    await call('/doedit', form({ _id: ID, companyName: 'Acme 2' }));
    expect(rows[0].companyName).toBe('Acme 2');
    await call(`/delete?id=${ID}`);
    expect(rows).toHaveLength(1);
  });
  it('searches, filters by month and archives', async () => {
    expect(await (await call('/api/typeAhead')).json()).toHaveLength(1);
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    expect(await (await call(`/api/month/${month}`)).json()).toHaveLength(1);
    const send = (body) => call('/api/archive', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    expect((await send({})).status).toBe(400);
    expect((await send([ID])).status).toBe(200);
    expect(rows[0].acts).toBe('archived');
  });
  it('answers 404 for bad ids and unknown pages', async () => {
    expect((await call('/edit?id=nonsense')).status).toBe(404);
    expect((await call('/nope')).status).toBe(404);
    expect((await call('/delete?id=nonsense')).status).toBe(302);
  });
});
