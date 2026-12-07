import typeAhead from './typeAhead.js';
import { rowsHtml } from './rows.js';

const searchField = document.getElementById('search-field');
const months = document.getElementById('months');

if (searchField) {
    fetch('/api/typeAhead')
        .then((response) => response.json())
        .then((data) => new typeAhead(searchField, data, '.jobs-content tbody'));
}

months?.addEventListener('change', async () => {
    const response = await fetch(`/api/month/${encodeURIComponent(months.value)}`);
    const holder = document.querySelector('.jobs-content tbody');
    if (holder) holder.innerHTML = rowsHtml(await response.json());
});
