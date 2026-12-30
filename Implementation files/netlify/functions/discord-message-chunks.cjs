const DISCORD_MESSAGE_LIMIT = 2000;

function findDiscordChunkBoundary(text, limit) {
  const window = text.slice(0, limit + 1);
  const minimumNaturalBoundary = Math.floor(limit * 0.55);

  const paragraphBoundary = window.lastIndexOf('\n\n');
  if (paragraphBoundary >= minimumNaturalBoundary) return paragraphBoundary;

  const lineBoundary = window.lastIndexOf('\n');
  if (lineBoundary >= minimumNaturalBoundary) return lineBoundary;

  let sentenceBoundary = -1;
  const sentencePattern = /[.!?…]["')\]]?(?=\s|$)/g;
  for (const match of window.matchAll(sentencePattern)) {
    const end = match.index + match[0].length;
    if (end <= limit) sentenceBoundary = end;
  }
  if (sentenceBoundary >= minimumNaturalBoundary) return sentenceBoundary;

  const whitespaceBoundary = window.slice(0, limit + 1).search(/\s+\S*$/);
  if (whitespaceBoundary >= minimumNaturalBoundary) return whitespaceBoundary;

  return limit;
}

function splitDiscordMessage(value, limit = DISCORD_MESSAGE_LIMIT) {
  const safeLimit = Math.max(1, Math.min(DISCORD_MESSAGE_LIMIT, Number(limit) || DISCORD_MESSAGE_LIMIT));
  let remaining = String(value || '').trim();
  if (!remaining) return [];

  const chunks = [];
  while (remaining.length > safeLimit) {
    const boundary = findDiscordChunkBoundary(remaining, safeLimit);
    const chunk = remaining.slice(0, boundary).trimEnd();
    if (!chunk) {
      chunks.push(remaining.slice(0, safeLimit));
      remaining = remaining.slice(safeLimit).trimStart();
      continue;
    }
    chunks.push(chunk);
    remaining = remaining.slice(boundary).trimStart();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

module.exports = {
  DISCORD_MESSAGE_LIMIT,
  splitDiscordMessage
};
