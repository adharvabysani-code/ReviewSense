const fs = require('fs');
const t = fs.readFileSync('template.html', 'utf8');
const model = fs.readFileSync('model.js', 'utf8');
const data = fs.readFileSync('data.json', 'utf8').replace(/</g, '\\u003c');
const out = t.replace('/*MODEL*/', () => model).replace('/*DATA*/', () => data);
fs.writeFileSync('index.html', out);
console.log('index.html', (out.length / 1024).toFixed(0) + ' KB');
