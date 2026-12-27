// file:// pages cannot rely on fetch. Keep an offline copy in the HTML.
const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');
const json = JSON.stringify(JSON.parse(fs.readFileSync('art.json', 'utf8'))).replaceAll('<', '\\u003c');
const script = /(<script type="application\/json" id="offline-art">)[\s\S]*?<\/script>/;
if (!script.test(html)) throw new Error('Missing offline-art script');
fs.writeFileSync('index.html', html.replace(script, (_, start) => start + json + '</script>'));
