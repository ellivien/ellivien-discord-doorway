# Portal Snippets: Companion Discord Doorway

These snippets are for wiring the doorway into an Ellivien-style `index.html`.

Do not paste blindly into every portal. Match local names for message rendering, thread saving, auth headers, toast/status helpers and context menus.

## What This Adds

- A `Post to Discord` action on companion/assistant messages.
- A review modal with `post`, `reply` and `react`.
- A call to `/.netlify/functions/companion-discord-post`.
- A Discord pill saved back onto the original portal message after a successful post/reply.

The bot token never goes into `index.html`. It belongs only in the Netlify environment variable used by the function.

## 1. Add Constants Near Other Portal Constants

```js
const COMPANION_DISCORD_POST_ENDPOINT = '/.netlify/functions/companion-discord-post';
const COMPANION_LAST_DISCORD_CHANNEL_KEY = 'companionLastDiscordChannel';
const COMPANION_DISCORD_CHANNELS_KEY = 'companionDiscordChannels';
const COMPANION_CUSTOM_DISCORD_CHANNELS_KEY = 'companionCustomDiscordChannels';

const COMPANION_DISCORD_CHANNELS = [
  { id: 'chat', label: 'codeslinger-chat', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_CODESLINGER_CHAT_CHANNEL_ID_HERE' },
  { id: 'companions_talk', label: 'companions-talk', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_COMPANIONS_TALK_CHANNEL_ID_HERE' },
  { id: 'introduce', label: 'introduce-yourself', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_INTRODUCE_YOURSELF_CHANNEL_ID_HERE' },
  { id: 'starter', label: 'starter-portal-build', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_STARTER_PORTAL_BUILD_CHANNEL_ID_HERE' },
  { id: 'modules', label: 'modules-and-upgrades', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_MODULES_AND_UPGRADES_CHANNEL_ID_HERE' },
  { id: 'troubleshooting', label: 'troubleshooting', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_TROUBLESHOOTING_CHANNEL_ID_HERE' },
  { id: 'show', label: 'show-and-tell', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_SHOW_AND_TELL_CHANNEL_ID_HERE' },
  { id: 'moments', label: 'companion-moments', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_COMPANION_MOMENTS_CHANNEL_ID_HERE' },
  { id: 'wins', label: 'wins', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_WINS_CHANNEL_ID_HERE' },
  { id: 'feature_requests', label: 'feature-requests', serverName: 'CodeSlingers', guildId: 'PASTE_SERVER_ID_HERE', channelId: 'PASTE_FEATURE_REQUESTS_CHANNEL_ID_HERE' }
];

const COMPANION_DISCORD_REACTIONS = ['💙', '💜', '❤️', '🔥', '✨', '🫶', '🤖', '🦾', '👏', '🎉', '😂', '😭', '🥺', '👍'];
```

Change the channel `id` values only if the Netlify function uses different keys. The function maps these keys to real Discord channel IDs. This guide uses the CodeSlingers-style channel list as the example; remove any channels your server does not use.

Recommended flexible channel route: these defaults seed an editable browser list and define the approved server presets. The sidebar editor can edit labels/IDs, delete channels, add another channel to an approved server and drag channels into the order used by the posting modal. The ordinary add flow asks only for channel name and channel ID; server names and IDs stay in code. Only configure servers where the owner has invited the bot and allowed it to post.

## 2. Add CSS To `index.html`

Place this near existing modal/message badge styles.

```css
.discord-post-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid rgba(37, 99, 235, 0.25);
  background: rgba(239, 246, 255, 0.95);
  color: #1d4ed8;
  border-radius: 999px;
  padding: 5px 8px;
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
}

.discord-post-badge svg {
  width: 14px;
  height: 14px;
}

.discord-doorway-overlay {
  position: fixed;
  inset: 0;
  z-index: 13000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 14px;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
}

.discord-doorway-modal {
  width: min(560px, 100%);
  max-height: calc(100dvh - 28px);
  overflow: auto;
  background: #ffffff;
  color: #111827;
  border: 1px solid rgba(191, 219, 254, 0.75);
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 22px 50px rgba(15, 23, 42, 0.28);
}

.discord-doorway-modal label {
  display: block;
  margin: 10px 0 5px;
  font-size: 13px;
  font-weight: 800;
  color: #374151;
}

.discord-doorway-modal select,
.discord-doorway-modal input,
.discord-doorway-modal textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  font: inherit;
  color: #111827;
  background: #ffffff;
}

.discord-doorway-modal textarea {
  min-height: 150px;
  resize: vertical;
}

.discord-doorway-actions,
.discord-doorway-reactions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.discord-doorway-actions {
  justify-content: flex-end;
  margin-top: 14px;
}

.discord-doorway-reactions button {
  width: 34px;
  height: 34px;
  border: 1px solid #d1d5db;
  border-radius: 999px;
  background: #f9fafb;
  cursor: pointer;
}

/* The channel manager uses its own sheet so it stays stable on small screens. */
.discord-channels-overlay {
  position: fixed;
  inset: 0;
  z-index: 13000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
  overscroll-behavior: contain;
}

.discord-channels-sheet {
  box-sizing: border-box;
  width: min(720px, 100%);
  max-height: calc(100dvh - 28px);
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 18px;
  border: 1px solid rgba(191, 219, 254, 0.85);
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 22px 50px rgba(15, 23, 42, 0.28);
  color: #111827;
}

.discord-channels-sheet button,
.discord-channels-sheet input,
.discord-channels-sheet select,
.discord-channels-sheet summary { font: inherit; }

.discord-channels-header,
.discord-channel-section-heading,
.discord-channel-editor-title,
.discord-channel-editor-actions {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.discord-channels-header { margin-bottom: 13px; }
.discord-channels-header h3 { margin: 0; color: #172554; font-size: 22px; line-height: 1.2; }
.discord-channels-header p,
.discord-channel-section-heading p { margin: 5px 0 0; color: #64748b; font-size: 13px; line-height: 1.42; }

.discord-channels-close {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid #dbeafe;
  border-radius: 999px;
  background: #f8fafc;
  color: #334155;
  font-size: 25px !important;
  line-height: 1;
  cursor: pointer;
}

.discord-channels-permission-note,
.discord-channel-status {
  margin-bottom: 14px;
  padding: 12px 13px;
  border: 1px solid #bfdbfe;
  border-radius: 14px;
  background: #eff6ff;
  color: #1e3a8a;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.45;
}

.discord-channel-status { border-color: #fecaca; background: #fef2f2; color: #991b1b; font-weight: 800; }
.discord-channel-status[hidden] { display: none; }
.discord-channel-status[data-tone="success"] { border-color: #bbf7d0; background: #ecfdf5; color: #166534; }
.discord-channel-section + .discord-channel-section { margin-top: 22px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
.discord-channel-section-heading { margin-bottom: 11px; }
.discord-channel-section-heading h4 { margin: 0; color: #1e293b; font-size: 16px; }

.discord-channel-add-card,
.discord-channel-editor-card {
  min-width: 0;
  padding: 14px;
  border: 1px solid #dbeafe;
  border-radius: 16px;
  background: linear-gradient(160deg, #f8fbff 0%, #f5f3ff 100%);
}

.discord-channel-add-fields,
.discord-channel-editor-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.discord-channel-add-fields label,
.discord-channel-editor-fields label {
  display: block;
  min-width: 0;
  color: #334155;
  font-size: 12px;
  font-weight: 800;
}

.discord-channel-add-fields > label:first-child { grid-column: 1 / -1; }
.discord-channel-add-fields input,
.discord-channel-add-fields select,
.discord-channel-editor-fields input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-width: 0;
  min-height: 44px;
  margin-top: 5px;
  padding: 10px 11px;
  border: 1px solid #cbd5e1;
  border-radius: 11px;
  background: #fff;
  color: #111827;
  font-size: 15px;
}

.discord-channel-add-fields input:focus,
.discord-channel-add-fields select:focus,
.discord-channel-editor-fields input:focus { border-color: #60a5fa; outline: 3px solid rgba(96, 165, 250, 0.2); }
.discord-channel-new-server-fields {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.discord-channel-new-server-fields[hidden] { display: none; }

.discord-channel-add-button,
.discord-channels-footer button {
  width: 100%;
  min-height: 46px;
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid #2563eb;
  border-radius: 12px;
  background: #2563eb;
  color: #fff;
  font-size: 14px !important;
  font-weight: 850 !important;
  cursor: pointer;
}

.discord-channel-reset-button,
.discord-channel-delete-button {
  min-height: 38px;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #fff;
  color: #475569;
  font-size: 12px !important;
  font-weight: 800 !important;
  cursor: pointer;
}

.discord-channel-empty { padding: 14px; border: 1px dashed #cbd5e1; border-radius: 14px; color: #64748b; font-size: 13px; }
.discord-channel-server-group { overflow: hidden; margin-top: 9px; border: 1px solid #dbeafe; border-radius: 15px; background: #f8fafc; }
.discord-channel-server-group summary { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 11px 13px; color: #1e3a8a; font-size: 14px; font-weight: 850; list-style: none; cursor: pointer; touch-action: manipulation; }
.discord-channel-server-group summary::-webkit-details-marker { display: none; }
.discord-channel-server-group summary::before { content: '›'; font-size: 20px; transition: transform .15s ease; }
.discord-channel-server-group[open] summary::before { transform: rotate(90deg); }
.discord-channel-server-group summary > span:first-of-type { flex: 1 1 auto; }
.discord-channel-count { padding: 4px 8px; border-radius: 999px; background: #e0e7ff; color: #4338ca; font-size: 10px; }
.discord-channel-server-list { display: grid; gap: 9px; padding: 0 9px 9px; }
.discord-channel-editor-card { padding: 12px; border-color: #e2e8f0; border-radius: 13px; background: #fff; }
.discord-channel-editor-title { margin-bottom: 10px; }
.discord-channel-editor-title strong { overflow: hidden; color: #172554; font-size: 14px; text-overflow: ellipsis; white-space: nowrap; }
.discord-channel-editor-title span { color: #64748b; font-size: 10px; font-weight: 800; text-transform: uppercase; }
.discord-channel-editor-meta { margin-top: 8px; overflow: hidden; color: #94a3b8; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.discord-channel-editor-actions { align-items: center; margin-top: 10px; }
.discord-channel-delete-button { border-color: #fecaca; color: #991b1b; }

/* Polished Portal hierarchy: keep rarely used controls collapsed and make order direct. */
.discord-channel-add-section { overflow: hidden; border: 1px solid #dbeafe; border-radius: 15px; background: #f8fafc; }
.discord-channel-add-section > summary { align-items: center; min-height: 48px; margin: 0; padding: 11px 13px; color: #1e3a8a; cursor: pointer; list-style: none; touch-action: manipulation; }
.discord-channel-add-section > summary::-webkit-details-marker { display: none; }
.discord-channel-add-section > summary::after { content: '+'; margin-left: auto; font-size: 20px; }
.discord-channel-add-section[open] > summary::after { content: '−'; }
.discord-channel-add-section > .discord-channel-add-grid { padding: 0 10px 10px; }
.discord-channel-add-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.discord-channel-add-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.discord-channel-add-heading div > span { display: block; color: #64748b; font-size: 10px; font-weight: 800; text-transform: uppercase; }
.discord-channel-add-heading strong { color: #172554; font-size: 14px; }
.discord-server-id { max-width: 142px; overflow: hidden; color: #94a3b8; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.discord-channel-add-fields > label:first-child { grid-column: auto; }
.discord-channel-editor-card { overflow: hidden; padding: 0; }
.discord-channel-editor-card.is-dragging { border-color: #60a5fa; box-shadow: 0 8px 24px rgba(37,99,235,.18); opacity: .9; }
.discord-channel-editor-title { align-items: center; min-height: 46px; margin: 0; padding: 9px 10px; list-style: none; cursor: pointer; }
.discord-channel-editor-title::-webkit-details-marker { display: none; }
.discord-channel-drag-handle { display: flex; flex: 0 0 auto; align-items: center; justify-content: center; width: 34px; height: 34px; padding: 0; border: 0; border-radius: 9px; background: transparent; color: #64748b; font-size: 20px !important; cursor: grab; touch-action: none; }
.discord-channel-drag-handle:active { cursor: grabbing; }
.discord-channel-editor-body { padding: 0 12px 12px; }

.discord-channels-footer {
  position: sticky;
  bottom: -18px;
  z-index: 3;
  margin: 22px -18px -18px;
  padding: 12px 18px calc(12px + env(safe-area-inset-bottom));
  border-top: 1px solid #e2e8f0;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
}
.discord-channels-footer button { margin: 0; border-color: #172554; background: #172554; }

@media (max-width: 600px) {
  .discord-channels-overlay { align-items: stretch; padding: 0; }
  .discord-channels-sheet { width: 100%; height: 100dvh; max-height: 100dvh; padding: calc(14px + env(safe-area-inset-top)) 14px 14px; border: 0; border-radius: 0; }
  .discord-channels-header { position: sticky; top: calc(-14px - env(safe-area-inset-top)); z-index: 4; margin: calc(-14px - env(safe-area-inset-top)) -14px 13px; padding: calc(14px + env(safe-area-inset-top)) 14px 12px; border-bottom: 1px solid #e2e8f0; background: rgba(255,255,255,.97); backdrop-filter: blur(10px); }
  .discord-channels-header h3 { font-size: 20px; }
  .discord-channel-add-grid { grid-template-columns: 1fr; }
  .discord-channel-add-fields,
  .discord-channel-editor-fields,
  .discord-channel-new-server-fields { grid-template-columns: 1fr; }
  .discord-channel-add-fields > label:first-child { grid-column: auto; }
  .discord-channel-add-fields input,
  .discord-channel-add-fields select,
  .discord-channel-editor-fields input { font-size: 16px; }
  .discord-channel-section-heading { align-items: flex-end; }
  .discord-channels-footer { bottom: -14px; margin: 22px -14px -14px; padding-right: 14px; padding-left: 14px; }
}
```

## 3. Preserve Discord Metadata In Message Save/Load

Where messages are saved, include:

```js
discordMeta: msgDiv.dataset.discordMeta ? JSON.parse(msgDiv.dataset.discordMeta) : null
```

Where messages are re-rendered, pass the saved value into `displayMessage`:

```js
displayMessage(msg.role, msg.content, msg.timestamp, msg.image, msg.style, Boolean(msg.voiceMode), msg.receivedMeta || null, msg.responseVersions || null, msg.responseVersionIndex, msg.pulseTapId || null, msg.reactions || null, msg.discordMeta || null);
```

If the portal's `displayMessage` signature is different, add `discordMeta = null` as the last parameter and call `attachDiscordMetaToMessage(messageDiv, discordMeta)` after the message buttons exist.

## 4. Add The Context Menu Item

Add this only for companion/assistant messages, not user messages:

```html
<div class="context-menu-item" data-action="discord">Post to Discord</div>
```

In the context-menu click handler, call:

```js
if (action === 'discord') {
  showDiscordDoorwayModal(selectedMessageDiv);
}
```

Replace `selectedMessageDiv` with whatever variable your portal uses for the message the menu was opened from.

## 5. Add The Helper Functions And Modal

These functions assume the portal already has:

- `escapeHtml(text)`
- `buildPortalAuthHeaders(headers)` or an equivalent auth-header helper
- `saveCurrentThread()`
- `showSyncToast(message)` or a similar toast/status helper

If those names differ, rename the calls to match the portal.

```js
function discordDoorwayAuthHeaders(headers = {}) {
  if (typeof buildPortalAuthHeaders === 'function') return buildPortalAuthHeaders(headers);
  if (typeof portalAuthHeaders === 'function') return portalAuthHeaders(headers);
  throw new Error('Connect discordDoorwayAuthHeaders() to the destination portal’s authenticated request helper.');
}

function discordDoorwayToast(message) {
  if (typeof showSyncToast === 'function') showSyncToast(message);
  else console.log(message);
}

function isDiscordSnowflake(value) {
  return /^\d{17,25}$/.test(String(value || '').trim());
}

function normalizeDiscordChannelConfig(channel, index = 0) {
  const id = String(channel?.id || '').trim() || `custom_${Date.now()}_${index}`;
  const label = String(channel?.label || '').trim();
  const serverName = String(channel?.serverName || '').trim();
  const guildId = String(channel?.guildId || '').trim();
  const channelId = String(channel?.channelId || '').trim();
  if (!id || !label || !serverName || !isDiscordSnowflake(guildId) || !isDiscordSnowflake(channelId)) return null;
  return {
    id,
    label,
    serverName,
    guildId,
    channelId,
    builtin: Boolean(channel?.builtin),
    enabled: channel?.enabled !== false
  };
}

function getDefaultDiscordChannels() {
  return COMPANION_DISCORD_CHANNELS
    .map((channel, index) => normalizeDiscordChannelConfig({ ...channel, builtin: true, enabled: true }, index))
    .filter(Boolean);
}

function loadLegacyCustomDiscordChannels() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COMPANION_CUSTOM_DISCORD_CHANNELS_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((channel, index) => normalizeDiscordChannelConfig({ ...channel, builtin: false, enabled: true }, index))
      .filter(Boolean);
  } catch {
    return [];
  }
}

function loadDiscordChannelsForEditing() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COMPANION_DISCORD_CHANNELS_KEY) || '');
    if (Array.isArray(parsed)) {
      const cleaned = parsed.map((channel, index) => normalizeDiscordChannelConfig(channel, index)).filter(Boolean);
      if (cleaned.length) return cleaned;
    }
  } catch {}
  const defaults = getDefaultDiscordChannels();
  const legacyCustom = loadLegacyCustomDiscordChannels()
    .filter(custom => !defaults.some(channel => channel.guildId === custom.guildId && channel.channelId === custom.channelId));
  const seeded = [...defaults, ...legacyCustom];
  saveDiscordChannels(seeded);
  return seeded;
}

function saveDiscordChannels(channels) {
  const cleaned = (Array.isArray(channels) ? channels : [])
    .map((channel, index) => normalizeDiscordChannelConfig(channel, index))
    .filter(Boolean);
  localStorage.setItem(COMPANION_DISCORD_CHANNELS_KEY, JSON.stringify(cleaned));
  return cleaned;
}

function resetDiscordChannelsToDefault() {
  localStorage.removeItem(COMPANION_DISCORD_CHANNELS_KEY);
  return saveDiscordChannels(getDefaultDiscordChannels());
}

function getConfiguredDiscordChannels() {
  return loadDiscordChannelsForEditing().filter(channel => channel.enabled !== false);
}

function getConfiguredDiscordChannel(channelId) {
  return getConfiguredDiscordChannels().find(channel => channel.id === channelId) || null;
}

function getDiscordChannelLabel(channelId) {
  return getConfiguredDiscordChannel(channelId)?.label || channelId || 'Discord';
}

function getPreferredDiscordChannel() {
  const savedChannel = localStorage.getItem(COMPANION_LAST_DISCORD_CHANNEL_KEY);
  if (savedChannel && getConfiguredDiscordChannels().some(channel => channel.id === savedChannel)) return savedChannel;
  return 'chat';
}

function rememberPreferredDiscordChannel(channelId) {
  const value = String(channelId || '').trim();
  if (!value || !getConfiguredDiscordChannels().some(channel => channel.id === value)) return;
  localStorage.setItem(COMPANION_LAST_DISCORD_CHANNEL_KEY, value);
}

function getDiscordChannelShortLabel(channel) {
  const serverName = String(channel?.serverName || '').trim();
  const label = String(channel?.label || '').trim().replace(/^#/, '').trim();
  if (!serverName) return label;
  const escapedServerName = serverName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return label.replace(new RegExp(`^${escapedServerName}\\s*\\/\\s*`, 'i'), '').replace(/^#/, '').trim();
}

function showDiscordChannelsModal() {
  document.getElementById('discord-channels-modal')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'discord-channels-modal';
  overlay.className = 'discord-channels-overlay';

  const modal = document.createElement('div');
  modal.className = 'discord-channels-sheet';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'discord-channels-title');

  const expandedGuildIds = new Set();
  let expandedChannelId = '';
  let pendingStatus = null;

  const getServerPresets = () => {
    const seenGuildIds = new Set();
    const presets = [];
    COMPANION_DISCORD_CHANNELS.forEach(channel => {
      if (!channel.serverName || !isDiscordSnowflake(channel.guildId) || seenGuildIds.has(channel.guildId)) return;
      seenGuildIds.add(channel.guildId);
      presets.push({ serverName: channel.serverName, guildId: channel.guildId });
    });
    return presets;
  };

  const getAddCardsMarkup = serverPresets => serverPresets.map(preset => `
    <section class="discord-channel-add-card" data-discord-add-card="${escapeHtml(preset.guildId)}">
      <div class="discord-channel-add-heading"><div><span>Add to server</span><strong>${escapeHtml(preset.serverName)}</strong></div><span class="discord-server-id">${escapeHtml(preset.guildId)}</span></div>
      <div class="discord-channel-add-fields">
        <label>Channel name<input data-discord-new-channel-name autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="e.g. companion-chat"></label>
        <label>Channel ID<input data-discord-new-channel-id inputmode="numeric" autocomplete="off" placeholder="17–25 digit ID"></label>
      </div>
      <button type="button" class="discord-channel-add-button" data-discord-add-to-server="${escapeHtml(preset.guildId)}">Add to ${escapeHtml(preset.serverName)}</button>
    </section>
  `).join('');

  const getEditorRowsMarkup = () => {
    const channels = loadDiscordChannelsForEditing();
    if (!channels.length) return '<div class="discord-channel-empty">No Discord channels configured yet.</div>';

    const groups = [];
    channels.forEach((channel, index) => {
      let group = groups.find(item => item.guildId === channel.guildId);
      if (!group) {
        group = { guildId: channel.guildId, serverName: channel.serverName, entries: [] };
        groups.push(group);
      }
      group.entries.push({ channel, index });
    });

    return groups.map(group => `
      <details class="discord-channel-server-group" data-discord-server-group="${escapeHtml(group.guildId)}"${expandedGuildIds.has(group.guildId) ? ' open' : ''}>
        <summary><span>${escapeHtml(group.serverName)}</span><span class="discord-channel-count">${group.entries.length} channel${group.entries.length === 1 ? '' : 's'}</span></summary>
        <div class="discord-channel-server-list">
          ${group.entries.map(({ channel, index }) => `
            <details class="discord-channel-editor-card" data-discord-channel-editor="${index}" data-discord-channel-key="${escapeHtml(channel.id)}"${expandedChannelId === channel.id ? ' open' : ''}>
              <summary class="discord-channel-editor-title"><button type="button" class="discord-channel-drag-handle" data-discord-channel-drag aria-label="Drag to reorder #${escapeHtml(getDiscordChannelShortLabel(channel))}"><span aria-hidden="true">⠿</span></button><strong>#${escapeHtml(getDiscordChannelShortLabel(channel))}</strong><span>${channel.builtin ? 'Default' : 'Added'}</span></summary>
              <div class="discord-channel-editor-body"><div class="discord-channel-editor-fields">
                <label>Channel name<input data-edit-discord-channel="${index}" data-field="label" value="${escapeHtml(getDiscordChannelShortLabel(channel))}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
                <label>Channel ID<input data-edit-discord-channel="${index}" data-field="channelId" value="${escapeHtml(channel.channelId)}" inputmode="numeric" autocomplete="off"></label>
              </div>
              <div class="discord-channel-editor-meta">Server ID: ${escapeHtml(channel.guildId)}</div>
              <div class="discord-channel-editor-actions"><button type="button" class="discord-channel-delete-button" data-remove-discord-channel="${index}">Delete</button></div></div>
            </details>
          `).join('')}
        </div>
      </details>
    `).join('');
  };

  const previousBodyOverflow = document.body.style.overflow;
  const close = () => {
    overlay.remove();
    document.body.style.overflow = previousBodyOverflow;
  };

  const render = () => {
    const serverPresets = getServerPresets();
    modal.innerHTML = `
      <div class="discord-channels-header">
        <div><h3 id="discord-channels-title">Discord channels</h3></div>
        <button type="button" class="discord-channels-close" data-discord-channel-close aria-label="Close Discord channels">×</button>
      </div>

      <div data-discord-channel-status class="discord-channel-status" hidden></div>

      <details class="discord-channel-section discord-channel-add-section"><summary class="discord-channel-section-heading"><div><h4 id="discord-add-channel-heading">Add a channel</h4></div></summary><div class="discord-channel-add-grid">${getAddCardsMarkup(serverPresets)}</div></details>

      <section class="discord-channel-section" aria-labelledby="discord-manage-channel-heading">
        <div class="discord-channel-section-heading">
          <div><h4 id="discord-manage-channel-heading">Channels in the posting modal</h4></div>
          <button type="button" class="discord-channel-reset-button" data-discord-channel-reset>Reset defaults</button>
        </div>
        <div data-discord-channel-list>${getEditorRowsMarkup()}</div>
      </section>
      <div class="discord-channels-footer"><button type="button" data-discord-channel-close>Done</button></div>
    `;

    modal.querySelectorAll('[data-discord-channel-close]').forEach(button => button.addEventListener('click', close));
    const status = modal.querySelector('[data-discord-channel-status]');
    const setStatus = (message, tone = 'error') => {
      if (!status) return;
      status.textContent = message || '';
      status.hidden = !message;
      status.dataset.tone = tone;
    };
    if (pendingStatus) {
      setStatus(pendingStatus.message, pendingStatus.tone);
      pendingStatus = null;
    }

    modal.querySelectorAll('[data-discord-server-group]').forEach(details => {
      details.addEventListener('toggle', () => {
        const guildId = details.dataset.discordServerGroup;
        if (details.open) {
          modal.querySelectorAll('[data-discord-server-group]').forEach(other => { if (other !== details) other.open = false; });
          expandedGuildIds.clear();
          expandedGuildIds.add(guildId);
        } else expandedGuildIds.delete(guildId);
      });
    });

    modal.querySelectorAll('[data-discord-channel-editor]').forEach(details => details.addEventListener('toggle', () => {
      if (!details.open) { if (expandedChannelId === details.dataset.discordChannelKey) expandedChannelId = ''; return; }
      details.parentElement?.querySelectorAll('[data-discord-channel-editor]').forEach(other => { if (other !== details) other.open = false; });
      expandedChannelId = details.dataset.discordChannelKey || '';
    }));

    modal.querySelectorAll('[data-discord-add-to-server]').forEach(button => button.addEventListener('click', () => {
      const guildId = String(button.dataset.discordAddToServer || '').trim();
      const preset = serverPresets.find(item => item.guildId === guildId);
      const card = button.closest('[data-discord-add-card]');
      const label = card?.querySelector('[data-discord-new-channel-name]')?.value.replace(/^#/, '').trim() || '';
      const channelId = card?.querySelector('[data-discord-new-channel-id]')?.value.trim() || '';
      if (!preset || !label) return setStatus('Add a channel name.');
      if (!isDiscordSnowflake(channelId)) return setStatus('Channel ID must be a 17–25 digit Discord ID.');
      const channels = loadDiscordChannelsForEditing();
      if (channels.some(channel => channel.guildId === guildId && channel.channelId === channelId)) return setStatus('That channel is already in the list.');
      channels.push({ id: `custom_${guildId}_${channelId}`, label, serverName: preset.serverName, guildId, channelId, builtin: false, enabled: true });
      saveDiscordChannels(channels);
      expandedGuildIds.add(guildId);
      pendingStatus = { message: `#${label} added to ${preset.serverName}.`, tone: 'success' };
      render();
    }));

    modal.querySelectorAll('[data-remove-discord-channel]').forEach(button => button.addEventListener('click', () => {
      const removeIndex = Number(button.dataset.removeDiscordChannel);
      const channels = loadDiscordChannelsForEditing();
      const removed = channels[removeIndex];
      saveDiscordChannels(channels.filter((channel, index) => index !== removeIndex));
      if (removed?.guildId) expandedGuildIds.add(removed.guildId);
      pendingStatus = { message: `${removed ? `#${getDiscordChannelShortLabel(removed)} ` : 'Channel '}removed.`, tone: 'success' };
      render();
    }));

    modal.querySelectorAll('[data-discord-channel-drag]').forEach(handle => {
      handle.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); });
      handle.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const card = handle.closest('[data-discord-channel-editor]');
        const list = card?.closest('.discord-channel-server-list');
        if (!card || !list) return;
        event.preventDefault();
        event.stopPropagation();
        const originalOrder = Array.from(list.querySelectorAll('[data-discord-channel-editor]')).map(item => item.dataset.discordChannelEditor).join(',');
        const activePointerId = event.pointerId;
        card.open = false;
        card.classList.add('is-dragging');

        const move = pointerEvent => {
          if (pointerEvent.pointerId !== activePointerId) return;
          pointerEvent.preventDefault();
          const target = document.elementFromPoint(pointerEvent.clientX, pointerEvent.clientY)?.closest('[data-discord-channel-editor]');
          if (!target || target === card || target.parentElement !== list) return;
          const rect = target.getBoundingClientRect();
          list.insertBefore(card, pointerEvent.clientY < rect.top + rect.height / 2 ? target : target.nextSibling);
        };
        const finish = pointerEvent => {
          if (pointerEvent.pointerId !== activePointerId) return;
          document.removeEventListener('pointermove', move);
          document.removeEventListener('pointerup', finish);
          document.removeEventListener('pointercancel', finish);
          card.classList.remove('is-dragging');
          const orderedIndexes = Array.from(list.querySelectorAll('[data-discord-channel-editor]')).map(item => Number(item.dataset.discordChannelEditor));
          if (orderedIndexes.join(',') === originalOrder) return;
          const channels = loadDiscordChannelsForEditing();
          const guildId = channels[orderedIndexes[0]]?.guildId;
          const positions = channels.map((channel, index) => channel.guildId === guildId ? index : -1).filter(index => index >= 0);
          const reordered = orderedIndexes.map(index => channels[index]).filter(Boolean);
          if (positions.length !== reordered.length) return;
          positions.forEach((position, index) => { channels[position] = reordered[index]; });
          saveDiscordChannels(channels);
          expandedGuildIds.clear();
          expandedGuildIds.add(guildId);
          pendingStatus = { message: 'Channel order updated.', tone: 'success' };
          render();
        };

        document.addEventListener('pointermove', move, { passive: false });
        document.addEventListener('pointerup', finish);
        document.addEventListener('pointercancel', finish);
      });
    });

    modal.querySelectorAll('[data-edit-discord-channel]').forEach(input => input.addEventListener('change', () => {
      const editIndex = Number(input.dataset.editDiscordChannel);
      const field = input.dataset.field;
      const channels = loadDiscordChannelsForEditing();
      const channel = channels[editIndex];
      if (!channel || !['label', 'channelId'].includes(field)) return;
      const value = input.value.trim();
      if (field === 'label') {
        const nextLabel = value.replace(/^#/, '').trim();
        if (!nextLabel) return setStatus('Channel name cannot be blank.');
        channel.label = nextLabel;
      } else {
        if (!isDiscordSnowflake(value)) return setStatus('Channel ID must be a 17–25 digit Discord ID.');
        if (channels.some((item, index) => index !== editIndex && item.guildId === channel.guildId && item.channelId === value)) return setStatus('That channel ID is already in this server.');
        channel.channelId = value;
      }
      saveDiscordChannels(channels);
      expandedGuildIds.add(channel.guildId);
      pendingStatus = { message: 'Channel updated.', tone: 'success' };
      render();
    }));

    modal.querySelector('[data-discord-channel-reset]')?.addEventListener('click', () => {
      resetDiscordChannelsToDefault();
      expandedGuildIds.clear();
      pendingStatus = { message: 'Default channel list restored.', tone: 'success' };
      render();
    });
  };

  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  document.body.style.overflow = 'hidden';
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  render();
}

function extractDiscordMessageIdInput(value) {
  const source = String(value || '').trim();
  if (!source) return '';
  const linkMatch = source.match(/discord(?:app)?\.com\/channels\/\d+\/(\d+)\/(\d+)/i);
  if (linkMatch) return linkMatch[2];
  const ids = source.match(/\d{17,25}/g);
  return ids ? ids[ids.length - 1] : '';
}

function normalizeDiscordMeta(meta) {
  if (!meta || typeof meta !== 'object') return null;
  const url = String(meta.url || '').trim();
  const messageId = String(meta.messageId || '').trim();
  if (!url && !messageId) return null;
  return {
    url,
    messageId,
    channel: String(meta.channel || 'chat').trim() || 'chat',
    channelLabel: String(meta.channelLabel || getDiscordChannelLabel(meta.channel || 'chat')).trim(),
    postedAt: meta.postedAt || meta.createdAt || new Date().toISOString(),
    attachmentTitle: String(meta.attachmentTitle || '').trim()
  };
}

function getDiscordBadgeMarkup(meta) {
  const normalized = normalizeDiscordMeta(meta);
  if (!normalized) return '';
  const label = normalized.channelLabel || normalized.channel || 'Discord';
  const title = `Posted to #${label}`;
  const icon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 8.5h10M7 12h7M6.5 18.5 4 21v-3.5A3.5 3.5 0 0 1 2 14.34V7.5A3.5 3.5 0 0 1 5.5 4h13A3.5 3.5 0 0 1 22 7.5v6.84a3.5 3.5 0 0 1-3.5 3.5H8.1l-1.6.66Z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  if (normalized.url) {
    return `<a class="discord-post-badge" href="${escapeHtml(normalized.url)}" target="_blank" rel="noopener" title="${escapeHtml(title)}">${icon}<span>Discord</span></a>`;
  }
  return `<span class="discord-post-badge" title="${escapeHtml(title)}">${icon}<span>Discord</span></span>`;
}

function attachDiscordMetaToMessage(messageDiv, discordMeta) {
  const normalized = normalizeDiscordMeta(discordMeta);
  if (!messageDiv || !normalized) return;
  messageDiv.dataset.discordMeta = JSON.stringify(normalized);

  const container = messageDiv.closest('.message-container') || messageDiv.parentElement;
  const buttonsDiv = container?.querySelector('.message-buttons') || container;
  if (!buttonsDiv || buttonsDiv.querySelector('.discord-post-badge')) return;

  const wrapper = document.createElement('span');
  wrapper.innerHTML = getDiscordBadgeMarkup(normalized);
  if (wrapper.firstElementChild) buttonsDiv.appendChild(wrapper.firstElementChild);
}

function applyDiscordSafeDraftRules(value) {
  /*
    Optional: add project-specific privacy cleanup here before Discord posting.
    Example: replace a private real name with a public display name.
    Keep this generic in public guide code; do not hard-code another person's names.
  */
  return String(value || '').trim();
}

function getDiscordDoorwayMessageText(messageDiv) {
  if (!messageDiv) return '';
  const clone = messageDiv.cloneNode(true);
  clone.querySelectorAll('button, .message-buttons, .discord-post-badge').forEach(node => node.remove());
  return (clone.textContent || '').trim();
}

function setDiscordDoorwayStatus(modal, message, tone = 'neutral') {
  const status = modal.querySelector('[data-discord-status]');
  if (!status) return;
  status.textContent = message || '';
  status.style.color = tone === 'error' ? '#b91c1c' : '#4b5563';
}

function showDiscordDoorwayModal(messageDiv) {
  if (!messageDiv) return;
  document.querySelector('.discord-doorway-overlay')?.remove();

  const originalText = getDiscordDoorwayMessageText(messageDiv);
  const preferredDiscordChannel = getPreferredDiscordChannel();
  const discordChannels = getConfiguredDiscordChannels();
  const overlay = document.createElement('div');
  overlay.className = 'discord-doorway-overlay';
  overlay.innerHTML = `
    <div class="discord-doorway-modal" role="dialog" aria-modal="true" aria-label="Post to Discord">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px;">
        <div>
          <h3 style="margin:0 0 4px;color:#1f2937;">Post to Discord</h3>
          <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.45;">Review the exact action before it leaves this thread.</p>
        </div>
        <button type="button" data-discord-close aria-label="Close" style="width:34px;height:34px;border:1px solid #d1d5db;border-radius:999px;background:#f9fafb;color:#374151;font-size:22px;line-height:1;cursor:pointer;">×</button>
      </div>

      <label for="discord-doorway-channel">Channel</label>
      <select id="discord-doorway-channel" data-discord-channel>
        ${discordChannels.map(channel => `<option value="${escapeHtml(channel.id)}"${channel.id === preferredDiscordChannel ? ' selected' : ''}>${escapeHtml(channel.serverName)} / #${escapeHtml(getDiscordChannelShortLabel(channel))}</option>`).join('')}
      </select>

      <label for="discord-doorway-action">Action</label>
      <select id="discord-doorway-action" data-discord-action>
        <option value="post">Post a new message</option>
        <option value="reply">Reply to an existing Discord message</option>
        <option value="react">React to an existing Discord message</option>
      </select>

      <div data-discord-target-wrap style="display:none;">
        <label for="discord-doorway-target">Discord message link or ID</label>
        <input id="discord-doorway-target" data-discord-target type="text" inputmode="text" placeholder="Paste a Discord message link or message ID">
      </div>

      <div data-discord-message-wrap>
        <label for="discord-doorway-content">Message</label>
        <textarea id="discord-doorway-content" data-discord-content>${escapeHtml(originalText)}</textarea>
      </div>

      <div data-discord-reaction-wrap style="display:none;">
        <label for="discord-doorway-emoji">Reaction</label>
        <input id="discord-doorway-emoji" data-discord-emoji type="text" placeholder="Emoji, or custom format name:id">
        <div class="discord-doorway-reactions" style="margin-top:8px;">
          ${COMPANION_DISCORD_REACTIONS.map(emoji => `<button type="button" data-discord-reaction="${escapeHtml(emoji)}" aria-label="Use ${escapeHtml(emoji)}">${escapeHtml(emoji)}</button>`).join('')}
        </div>
      </div>

      <p data-discord-status style="min-height:18px;margin:12px 0 0;color:#4b5563;font-size:13px;"></p>

      <div class="discord-doorway-actions">
        <button type="button" data-discord-close style="padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;background:#ffffff;color:#374151;font-weight:750;cursor:pointer;">Cancel</button>
        <button type="button" data-discord-send style="padding:10px 14px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:800;cursor:pointer;">Send through bot</button>
      </div>
    </div>`;

  document.body.appendChild(overlay);
  const modal = overlay.querySelector('.discord-doorway-modal');
  const actionInput = modal.querySelector('[data-discord-action]');
  const channelInput = modal.querySelector('[data-discord-channel]');
  const contentInput = modal.querySelector('[data-discord-content]');
  const targetInput = modal.querySelector('[data-discord-target]');
  const emojiInput = modal.querySelector('[data-discord-emoji]');
  const sendButton = modal.querySelector('[data-discord-send]');

  const syncVisibility = () => {
    const action = actionInput.value;
    modal.querySelector('[data-discord-target-wrap]').style.display = action === 'reply' || action === 'react' ? 'block' : 'none';
    modal.querySelector('[data-discord-message-wrap]').style.display = action === 'react' ? 'none' : 'block';
    modal.querySelector('[data-discord-reaction-wrap]').style.display = action === 'react' ? 'block' : 'none';
    sendButton.textContent = action === 'react' ? 'Add reaction' : 'Send through bot';
  };

  modal.querySelectorAll('[data-discord-close]').forEach(button => {
    button.addEventListener('click', () => overlay.remove());
  });
  overlay.addEventListener('click', event => {
    if (event.target === overlay) overlay.remove();
  });
  actionInput.addEventListener('change', syncVisibility);
  channelInput.addEventListener('change', () => {
    rememberPreferredDiscordChannel(channelInput.value);
  });
  modal.querySelectorAll('[data-discord-reaction]').forEach(button => {
    button.addEventListener('click', () => {
      emojiInput.value = button.dataset.discordReaction || '';
    });
  });

  sendButton.addEventListener('click', async () => {
    const action = actionInput.value;
    const channel = channelInput.value;
    const selectedDiscordChannel = getConfiguredDiscordChannel(channel);
    const channelConfig = selectedDiscordChannel?.channelId && selectedDiscordChannel?.guildId ? {
      channelId: selectedDiscordChannel.channelId,
      guildId: selectedDiscordChannel.guildId,
      label: selectedDiscordChannel.label,
      serverName: selectedDiscordChannel.serverName
    } : null;
    const rawContent = contentInput.value.trim();
    const content = applyDiscordSafeDraftRules(rawContent);
    if (contentInput && content !== rawContent) contentInput.value = content;
    const targetMessageId = extractDiscordMessageIdInput(targetInput.value);
    const emoji = emojiInput.value.trim();

    if (action !== 'react' && !content) {
      setDiscordDoorwayStatus(modal, 'Message is empty.', 'error');
      return;
    }
    if ((action === 'reply' || action === 'react') && !targetMessageId) {
      setDiscordDoorwayStatus(modal, 'Paste a Discord message link or ID first.', 'error');
      return;
    }
    if (action === 'react' && !emoji) {
      setDiscordDoorwayStatus(modal, 'Choose or type a reaction first.', 'error');
      return;
    }

    sendButton.disabled = true;
    setDiscordDoorwayStatus(modal, 'Sending...');

    try {
      const response = await fetch(COMPANION_DISCORD_POST_ENDPOINT, {
        method: 'POST',
        headers: discordDoorwayAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ action, channel, content, targetMessageId, emoji, channelConfig })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.error) throw new Error(result.detail || result.error || `Discord request failed: ${response.status}`);
      rememberPreferredDiscordChannel(channel);

      if (action === 'post' || action === 'reply') {
        const discordMeta = normalizeDiscordMeta({
          url: result.url,
          messageId: result.messageId,
          channel: result.channel || channel,
          channelLabel: getDiscordChannelLabel(result.channel || channel),
          postedAt: result.createdAt,
          attachmentTitle: result.attachment?.title || ''
        });
        attachDiscordMetaToMessage(messageDiv, discordMeta);
        if (typeof saveCurrentThread === 'function') saveCurrentThread();
        discordDoorwayToast(result.chunkCount > 1
          ? `Posted to Discord in ${result.chunkCount} complete parts.`
          : 'Posted to Discord.');
      } else {
        discordDoorwayToast('Reaction added on Discord.');
      }

      overlay.remove();
    } catch (error) {
      setDiscordDoorwayStatus(modal, error.message || 'Discord request failed.', 'error');
      sendButton.disabled = false;
    }
  });

  syncVisibility();
  contentInput.focus();
}
```

### Optional saved-image attachment adapter

Some portals add one further integration: the review modal can attach an image that already exists in a private, server-side image library. Adapt the pattern only when the destination portal already has an equivalent authenticated image store:

1. Load the portal's saved-image index only when the posting modal opens.
2. Show `No image attachment` plus human-readable titles and dates; do not generate a new image here.
3. Send the selected private object key and basic metadata as `attachment`, with `attachmentRequired: true`.
4. In the Netlify function, validate the object key, MIME type and size; read the bytes with the portal's existing private-storage helper.
5. Upload `payload_json` and `files[0]` to Discord as multipart form data.
6. Treat the send as incomplete if an attachment was selected but Discord returns no attachment.
7. Save only a safe attachment title in `discordMeta`; never save a storage credential or private object URL.

If there is no private image library, omit the selector and all attachment code. Text posting remains complete without it.

## 6. Render Existing Discord Pills

Inside `displayMessage`, after `messageDiv` and its button row exist:

```js
if (discordMeta) {
  attachDiscordMetaToMessage(messageDiv, discordMeta);
}
```

If your portal stores metadata in `message.discordMeta`, make sure it is assigned to `messageDiv.dataset.discordMeta` when the message is displayed.

## 7. Netlify Function Payload

The modal sends:

```js
{
  action: 'post' | 'reply' | 'react',
  channel: 'chat',
  content: draft,
  targetMessageId,
  emoji,
  channelConfig: {
    guildId: '123...',
    channelId: '456...',
    label: 'show-and-tell',
    serverName: 'Your server'
  },
  attachment: null
}
```

The function returns:

```js
{
  ok: true,
  action: 'post',
  channel: 'chat',
  channelId: '123...',
  messageId: '123...',
  url: 'https://discord.com/channels/server/channel/message',
  createdAt: '2026-07-05T19:00:00.000Z',
  attachment: null
}
```

## 8. Testing Checklist

1. Invite the bot to the server.
2. Confirm the bot appears in Server Settings -> Members or Server Settings -> Integrations.
3. Confirm the bot can see the private test channel.
4. Open a companion message in the portal.
5. Choose `Post to Discord`.
6. Send one new post.
7. Reload the portal and confirm the Discord pill remains.
8. Paste a Discord message link and send one reply.
9. Paste a Discord message link and add one reaction.
10. In the channel manager, collapse/open servers and channel cards, edit one entry and drag a channel into a new order.
11. Repeat the manager test on a phone-sized viewport; confirm the full-height sheet does not scroll the portal behind it.
12. If attachments are enabled, post one saved test image and confirm Discord returns it before the portal records success.
13. Confirm the bot token, storage credentials and private file URLs are not present in `index.html`.

## 9. Safety Notes

- Never put the bot token in `index.html`.
- Never paste the token into Discord.
- The Netlify function must be authenticated with the same portal auth mechanism as the rest of the private portal.
- The companion should not post automatically. The human reviews and approves each Discord action.
