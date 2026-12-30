const assert = require('node:assert/strict');
const test = require('node:test');

const {
  DISCORD_MESSAGE_LIMIT,
  splitDiscordMessage
} = require('../Implementation files/netlify/functions/discord-message-chunks.cjs');

test('short messages remain one complete part', () => {
  assert.deepEqual(splitDiscordMessage('Hello from the doorway.'), ['Hello from the doorway.']);
});

test('long messages are split without losing their words', () => {
  const paragraphs = Array.from({ length: 40 }, (_, index) =>
    `Paragraph ${index + 1} carries a complete thought and should survive the Discord transport boundary.`
  );
  const original = paragraphs.join('\n\n');
  const parts = splitDiscordMessage(original);

  assert.ok(parts.length > 1);
  assert.ok(parts.every(part => part.length <= DISCORD_MESSAGE_LIMIT));
  assert.equal(parts.join('\n\n'), original);
});

test('a single unbroken run is split safely at the hard limit', () => {
  const original = 'x'.repeat(DISCORD_MESSAGE_LIMIT * 2 + 17);
  const parts = splitDiscordMessage(original);

  assert.deepEqual(parts.map(part => part.length), [2000, 2000, 17]);
  assert.equal(parts.join(''), original);
});
