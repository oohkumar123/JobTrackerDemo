// Writes the browser-only demo to demo-dist/.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'demo-dist');
const from = (...p) => path.join(root, ...p);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'lib'), { recursive: true });

const views = {};
for (const dir of ['views', 'views/partials']) {
  for (const file of fs.readdirSync(from(dir))) {
    if (file.endsWith('.ejs') && !['test.ejs', 'list-bak.ejs'].includes(file)) views[file.replace('.ejs', '')] = fs.readFileSync(from(dir, file), 'utf8');
  }
}
const formData = require(from('remoteLib', 'data.js'));
fs.writeFileSync(path.join(out, 'views.js'), `window.views = ${JSON.stringify(views)};\nwindow.formData = ${JSON.stringify(formData)};\n`);

for (const [source, target] of [
  ['public/style.css', 'style.css'], ['public/lib/rows.js', 'lib/rows.js'], ['lib/jobs.js', 'lib/jobs.js'],
  ['demo/store.js', 'store.js'], ['demo/demo.js', 'demo.js'],
  ['node_modules/ejs/ejs.min.js', 'ejs.min.js'], ['node_modules/moment/min/moment.min.js', 'moment.min.js'],
]) fs.copyFileSync(from(source), path.join(out, target));

const scripts = ['ejs.min.js', 'moment.min.js', 'views.js', 'lib/jobs.js', 'store.js', 'demo.js'];
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Job Tracker Demo</title>
  <link rel="stylesheet" href="style.css">
  <style>.demo-note{max-width:1200px;margin:10px auto;font:13px arial;text-align:center}</style>
</head>
<body>
  <p class="demo-note">Demo with made-up data, saved only in your browser. Any login works. <a href="tests/">Tests</a></p>
  <div id="app"></div>
  ${scripts.map((s) => `<script src="${s}"></script>`).join('\n  ')}
</body>
</html>
`);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
const report = from('test-report', 'index.html');
if (fs.existsSync(report)) {
  fs.mkdirSync(path.join(out, 'tests'));
  fs.copyFileSync(report, path.join(out, 'tests', 'index.html'));
}
console.log('Demo written to demo-dist/');
