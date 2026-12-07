// Renders the app's real EJS views in the browser; routes live after the # in the address.
const store = window.createStore(window.localStorage);
const { reqs, acts, locs } = window.formData;
const compiled = {};

function render(name, data) {
  compiled[name] ||= ejs.compile(window.views[name], { client: true });
  const include = (file, extra) => render(file.split('/').pop().replace('.ejs', ''), { ...data, ...extra });
  return compiled[name](data, undefined, include);
}

function show(name, data) {
  const html = render(name, { moment, safeLink: window.jobs.safeLink, reqs, acts, locs, ...data });
  const page = new DOMParser().parseFromString(html, 'text/html');
  document.getElementById('app').innerHTML = page.body.innerHTML;
  document.title = `Job Tracker Demo | ${data.title}`;
  wire();
}

function route() {
  const [path, query] = (location.hash.slice(1) || '/list').split('?');
  const id = new URLSearchParams(query).get('id');
  if (path === '/') return show('index', { title: 'Home', jobList: store.list('today', 'date') });
  if (path === '/add') return show('add', { title: 'Add Job' });
  if (path === '/edit' && store.get(id)) return show('edit', { title: 'Edit Job', job: store.get(id) });
  if (path === '/delete') { store.remove(id); return go('/list'); }
  if (path === '/login' || path === '/logout') return show('login', { title: 'Login' });
  if (path === '/list') return show('list', { title: 'Home', jobList: store.list('all', 'date') });
  if (path.startsWith('/list/sort/')) return show('list', { title: 'Home', jobList: store.list('all', path.split('/').pop()) });
  return show('404', { title: 'Not found' });
}

const go = (path) => { if (location.hash === `#${path}`) route(); else location.hash = path; };

async function wire() {
  const { rowsHtml, searchJobs } = await import('./lib/rows.js');
  const body = () => document.querySelector('.jobs-content tbody');
  const search = document.getElementById('search-field');
  const months = document.getElementById('months');
  search?.addEventListener('input', () => { if (body()) body().innerHTML = rowsHtml(searchJobs(store.list('all', 'date'), search.value)); });
  months?.addEventListener('change', () => { if (body()) body().innerHTML = rowsHtml(store.list('month', 'date', months.value)); });
  document.getElementById('check-all')?.addEventListener('click', (e) => {
    document.querySelectorAll('.archive-item').forEach((box) => { box.checked = e.target.checked; });
  });
  document.getElementById('archive')?.addEventListener('click', () => {
    store.archive([...document.querySelectorAll('.archive-item:checked')].map((box) => box.dataset.id));
    go('/list');
  });
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="/"]');
  if (!link || event.defaultPrevented) return;
  event.preventDefault();
  go(link.getAttribute('href'));
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const action = form.getAttribute('action');
  const entries = new FormData(form);
  const data = Object.fromEntries(entries);
  if (entries.has('reqs[]')) data['reqs[]'] = entries.getAll('reqs[]');
  if (action === '/doadd') { store.add(data); go('/'); }
  else if (action === '/doedit') { store.update(data._id, data); go('/list'); }
  else go('/list');
});

window.addEventListener('hashchange', route);
route();
