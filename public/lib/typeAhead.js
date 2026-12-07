import { rowsHtml, searchJobs } from './rows.js';

export default class typeAhead {
    constructor(searchField, data, tag) {
        const holder = document.querySelector(tag);
        searchField.addEventListener('input', () => {
            if (holder) holder.innerHTML = rowsHtml(searchJobs(data, searchField.value));
        });
    }
}
