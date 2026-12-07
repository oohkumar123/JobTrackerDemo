// In-memory stand-in for the MongoDB collection used by the model.
export function fakeCollection(rows) {
  const match = (row, query) => Object.entries(query).every(([key, value]) => {
    if (value?.$in) return value.$in.map(String).includes(String(row[key]));
    if (value?.$gte || value?.$lt) return (!value.$gte || row[key] >= value.$gte) && (!value.$lt || row[key] < value.$lt);
    return String(row[key]) === String(value);
  });
  return {
    rows,
    find: (query) => {
      const found = rows.filter((row) => match(row, query));
      const cursor = {
        sort: (key) => { found.sort((a, b) => String(a[key]).localeCompare(String(b[key]))); return cursor; },
        forEach: async (fn) => found.forEach(fn),
      };
      return cursor;
    },
    findOne: async (query) => rows.find((row) => match(row, query)) ?? null,
    insertOne: async (doc) => { rows.push(doc); },
    updateOne: async (query, update) => { Object.assign(rows.find((row) => match(row, query)) ?? {}, update.$set); },
    updateMany: async (query, update) => rows.filter((row) => match(row, query)).forEach((row) => Object.assign(row, update.$set)),
    deleteOne: async (query) => { const i = rows.findIndex((row) => match(row, query)); if (i >= 0) rows.splice(i, 1); },
  };
}
