const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const functionSource = fs.readFileSync(
  path.join(root, 'Implementation files/netlify/functions/companion-discord-post.js'),
  'utf8'
);
const browserSource = fs.readFileSync(
  path.join(root, 'Implementation files/portal-snippets/discord-doorway-snippets.md'),
  'utf8'
);

test('the public doorway never imposes the old browser or server truncation', () => {
  assert.doesNotMatch(browserSource, /data-discord-content[^>]*maxlength=["']2000["']/);
  assert.doesNotMatch(functionSource, /content\.length\s*>\s*2000/);
  assert.doesNotMatch(functionSource, /content\.slice\(0,\s*2000\)/);
});

test('the function splits complete drafts and exposes multi-part receipts', () => {
  assert.match(functionSource, /splitDiscordMessage\(content\)/);
  assert.match(functionSource, /chunkCount:\s*delivered\.length/);
  assert.match(functionSource, /messages:\s*delivered/);
});

test('partial Discord delivery is reported explicitly', () => {
  assert.match(functionSource, /Discord post was only partially delivered/);
  assert.match(functionSource, /deliveredCount:\s*delivered\.length/);
});
