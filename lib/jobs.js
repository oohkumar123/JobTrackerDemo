// Small rules shared by the server, the views and the browser demo.
(function (jobs) {
  jobs.SORTS = ['date', 'companyName', 'jobTitle'];
  jobs.sortKey = (key) => (jobs.SORTS.includes(key) ? key : 'date');

  // only web addresses may become links (blocks javascript: and friends)
  jobs.safeLink = (url) => (/^https?:\/\//i.test(String(url || '').trim()) ? String(url).trim() : '#');

  // the given month of the current year, or null for "all"
  jobs.monthRange = (month, now = new Date()) => {
    const m = Number(month);
    if (!Number.isInteger(m) || m < 1 || m > 12) return null;
    const year = now.getFullYear();
    return { $gte: new Date(year, m - 1, 1), $lt: new Date(year, m, 1) };
  };

  jobs.startOfToday = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate());
})(typeof module !== 'undefined' ? module.exports : (window.jobs = {}));
