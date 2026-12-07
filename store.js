// In-browser stand-in for the database, following the same rules as models/jobHunt.js.
(function (factory) {
  if (typeof module !== 'undefined') module.exports = factory(require('../lib/jobs'));
  else window.createStore = factory(window.jobs).createStore;
})(function (rules) {
  const sample = (now) => [
    ['Acme Robotics', 'Front End Engineer', 0, 'applied', ['reactjs', 'typescript'], 'remote'],
    ['Northwind Labs', 'Senior Web Developer', 0, 'applied', ['nodejs', 'api'], 'hybrid'],
    ['Globex', 'React Developer', 3, 'applied', ['reactjs', 'javascript'], 'remote'],
    ['Initech', 'Full Stack Engineer', 12, 'applied', ['php', 'sql/mysql'], 'office'],
    ['Umbrella Studio', 'Vue.js Developer', 40, 'interview', ['vuejs', 'nuxt'], 'remote'],
    ['Hooli', 'UI Engineer', 75, 'archived', ['jquery'], 'office'],
  ].map(([companyName, jobTitle, daysAgo, acts, reqs, locs], i) => ({
    _id: String(i + 1), companyName, jobTitle, acts, reqs, locs,
    date: new Date(now.getTime() - daysAgo * 86400000).toISOString(),
    jobLink: 'https://example.com/job', notes: 'Made-up sample entry.',
    recruiterName: '', recruiterContact: '', salaryRange: '',
  }));

  function createStore(storage, now = () => new Date()) {
    const KEY = 'job-tracker-demo';
    let rows;
    try { rows = JSON.parse(storage.getItem(KEY)); } catch (e) { rows = null; }
    if (!Array.isArray(rows)) rows = sample(now());
    const save = () => { try { storage.setItem(KEY, JSON.stringify(rows)); } catch (e) { /* private mode */ } };
    const find = (id) => rows.find((row) => row._id === String(id));
    const fields = ({ submit, _id, 'reqs[]': reqs, ...data }) => (reqs ? { ...data, reqs } : data);

    return {
      list(period, sort, month) {
        const range = period === 'month' ? rules.monthRange(month, now()) : null;
        const found = rows.filter((row) => {
          if (period === 'month' && !range) return true;
          if (row.acts !== 'applied') return false;
          const date = new Date(row.date);
          if (period === 'today') return date >= rules.startOfToday(now());
          return range ? date >= range.$gte && date < range.$lt : true;
        });
        const key = rules.sortKey(sort);
        return found.sort((a, b) => String(a[key]).localeCompare(String(b[key])));
      },
      get: find,
      add(data) {
        const id = String(Math.max(0, ...rows.map((r) => Number(r._id))) + 1);
        rows.push({ acts: 'applied', reqs: [], notes: '', ...fields(data), _id: id, date: now().toISOString() });
        save();
        return id;
      },
      update(id, data) {
        const row = find(id);
        if (row) Object.assign(row, { reqs: [] }, fields(data));
        save();
      },
      remove(id) { rows = rows.filter((row) => row._id !== String(id)); save(); },
      archive(ids) { ids.forEach((id) => { const row = find(id); if (row) row.acts = 'archived'; }); save(); },
    };
  }
  return { createStore };
});
