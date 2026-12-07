// Table rows for search and month filtering. Everything typed by a user is escaped.
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);
const safeLink = (url) => (/^https?:\/\//i.test(String(url || '').trim()) ? String(url).trim() : '#');

export const rowsHtml = (jobs) => jobs.map((job) => `<tr>
    <td class="checks"><input type="checkbox" class="archive-item" name="archiveItem" data-id="${escapeHtml(job._id)}"></td>
    <td class="date">${escapeHtml(moment(new Date(job.date)).format('MM/D/YYYY'))}</td>
    <td class="company-name">${escapeHtml(job.companyName)}</td>
    <td class="job-title">${escapeHtml(job.jobTitle)}</td>
    <td class="job-link"><a href="${escapeHtml(safeLink(job.jobLink))}" rel="noopener">Link</a></td>
    <td class="edit">
        <a href="/edit?id=${encodeURIComponent(job._id)}">edit</a> |
        <a href="/delete?id=${encodeURIComponent(job._id)}" onclick="return confirm('Are you sure?')">delete</a>
    </td>
</tr>`).join('');

// companies containing the text, those starting with it first
export const searchJobs = (jobs, text) => {
    const needle = text.trim().toLowerCase();
    if (!needle) return jobs;
    const name = (job) => String(job.companyName || '').toLowerCase();
    return jobs.filter((job) => name(job).includes(needle))
        .sort((a, b) => name(b).startsWith(needle) - name(a).startsWith(needle) || name(a).localeCompare(name(b)));
};
