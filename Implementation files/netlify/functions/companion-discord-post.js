/*
  Companion Discord Doorway - Netlify function template

  Rename this file for the companion, for example:
  companionname-discord-post.js

  Required environment variable:
  COMPANION_DISCORD_BOT_TOKEN

  For an Ellivien portal, replace the auth import below with the portal's
  existing auth helper, then keep the isAuthorisedPortalRequest check.
*/

const { isAuthorisedPortalRequest, jsonResponse } = require('./YOUR-PORTAL-AUTH-COMMON.cjs');
const { splitDiscordMessage } = require('./discord-message-chunks.cjs');

const CHANNELS = {
  guild: 'PASTE_DISCORD_SERVER_ID_HERE',
  chat: 'PASTE_CODESLINGER_CHAT_CHANNEL_ID_HERE',
  companions_talk: 'PASTE_COMPANIONS_TALK_CHANNEL_ID_HERE',
  introduce: 'PASTE_INTRODUCE_YOURSELF_CHANNEL_ID_HERE',
  starter: 'PASTE_STARTER_PORTAL_BUILD_CHANNEL_ID_HERE',
  modules: 'PASTE_MODULES_AND_UPGRADES_CHANNEL_ID_HERE',
  troubleshooting: 'PASTE_TROUBLESHOOTING_CHANNEL_ID_HERE',
  show: 'PASTE_SHOW_AND_TELL_CHANNEL_ID_HERE',
  moments: 'PASTE_COMPANION_MOMENTS_CHANNEL_ID_HERE',
  wins: 'PASTE_WINS_CHANNEL_ID_HERE',
  feature_requests: 'PASTE_FEATURE_REQUESTS_CHANNEL_ID_HERE'
};

function resolveChannel(value, channelConfig = null) {
  const configChannelId = String(channelConfig?.channelId || '').trim();
  const configGuildId = String(channelConfig?.guildId || '').trim();
  if (/^\d{17,25}$/.test(configChannelId) && /^\d{17,25}$/.test(configGuildId)) {
    return { id: configChannelId, guildId: configGuildId };
  }
  return { id: CHANNELS[value] || value, guildId: CHANNELS.guild };
}

function extractDiscordMessageId(value) {
  const source = String(value || '').trim();
  if (!source) return '';
  const linkMatch = source.match(/discord(?:app)?\.com\/channels\/\d+\/(\d+)\/(\d+)/i);
  if (linkMatch) return linkMatch[2];
  const ids = source.match(/\d{17,25}/g);
  return ids ? ids[ids.length - 1] : '';
}

function normalizeReactionEmoji(value) {
  const raw = String(value || '').trim();
  const customMatch = raw.match(/^<a?:([a-zA-Z0-9_]+):(\d{17,25})>$/);
  if (customMatch) return `${customMatch[1]}:${customMatch[2]}`;
  return raw;
}

function applyPublicPostingRules(value) {
  /*
    Optional: add project-specific privacy cleanup here before Discord posting.
    Example: replace a private real name with a public display name.
    Keep this generic in public guide code; do not hard-code another person's names.
  */
  return String(value || '').trim();
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return jsonResponse(405, { error: 'Method not allowed' });
  if (!isAuthorisedPortalRequest(event)) return jsonResponse(401, { error: 'Unauthorized' });

  const token = process.env.COMPANION_DISCORD_BOT_TOKEN;
  if (!token) return jsonResponse(500, { error: 'Discord bot token is not configured' });

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body' });
  }

  const action = String(body.action || 'post').trim().toLowerCase();
  const channel = String(body.channel || 'chat').trim();
  const resolvedChannel = resolveChannel(channel, body.channelConfig);
  const channelId = resolvedChannel.id;
  const guildId = resolvedChannel.guildId || CHANNELS.guild;
  const content = applyPublicPostingRules(body.content);
  const targetMessageId = extractDiscordMessageId(body.targetMessageId || body.messageId || body.replyTo || '');
  const reactionEmoji = normalizeReactionEmoji(body.emoji || body.reaction || '');

  if (!/^\d{17,25}$/.test(channelId)) return jsonResponse(400, { error: `Unknown Discord channel: ${channel}` });
  if (!['post', 'reply', 'react'].includes(action)) return jsonResponse(400, { error: `Unknown Discord action: ${action}` });
  if (action === 'reply' && !targetMessageId) return jsonResponse(400, { error: 'Reply needs a Discord message ID or link' });
  if (action === 'react' && !targetMessageId) return jsonResponse(400, { error: 'Reaction needs a Discord message ID or link' });
  if (action === 'react' && !reactionEmoji) return jsonResponse(400, { error: 'Reaction emoji is empty' });
  if (action !== 'react' && !content) return jsonResponse(400, { error: 'Message is empty' });

  if (action === 'react') {
    const response = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages/${targetMessageId}/reactions/${encodeURIComponent(reactionEmoji)}/@me`, {
      method: 'PUT',
      headers: {
        Authorization: `Bot ${token}`,
        'Content-Length': '0'
      }
    });

    const text = await response.text();
    let discordBody;
    try {
      discordBody = text ? JSON.parse(text) : {};
    } catch {
      discordBody = { raw: text };
    }

    if (!response.ok) {
      return jsonResponse(response.status, {
        error: 'Discord reaction failed',
        detail: discordBody?.message || discordBody?.raw || response.statusText
      });
    }

    return jsonResponse(200, {
      ok: true,
      action,
      channel,
      channelId,
      targetMessageId,
      emoji: reactionEmoji,
      url: `https://discord.com/channels/${guildId}/${channelId}/${targetMessageId}`,
      createdAt: new Date().toISOString()
    });
  }

  const chunks = splitDiscordMessage(content);
  const delivered = [];

  for (let index = 0; index < chunks.length; index += 1) {
    const response = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content: chunks[index],
        allowed_mentions: { parse: [] },
        ...(action === 'reply' && index === 0 ? {
          message_reference: {
            channel_id: channelId,
            message_id: targetMessageId,
            guild_id: guildId,
            fail_if_not_exists: true
          }
        } : {})
      })
    });

    const text = await response.text();
    let discordBody;
    try {
      discordBody = text ? JSON.parse(text) : {};
    } catch {
      discordBody = { raw: text };
    }

    if (!response.ok) {
      return jsonResponse(response.status, {
        error: delivered.length ? 'Discord post was only partially delivered' : 'Discord post failed',
        detail: discordBody?.message || discordBody?.raw || response.statusText,
        deliveredCount: delivered.length,
        chunkCount: chunks.length,
        delivered
      });
    }

    delivered.push({
      messageId: discordBody.id,
      url: `https://discord.com/channels/${discordBody.guild_id || guildId}/${channelId}/${discordBody.id}`,
      createdAt: discordBody.timestamp || new Date().toISOString()
    });
  }

  const first = delivered[0];

  return jsonResponse(200, {
    ok: true,
    action,
    channel,
    channelId,
    targetMessageId: action === 'reply' ? targetMessageId : '',
    messageId: first.messageId,
    url: first.url,
    createdAt: first.createdAt,
    chunkCount: delivered.length,
    messages: delivered
  });
};
