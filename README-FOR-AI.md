IMPORTANT COPY/PASTE WARNING
============================

Some examples in this guide are displayed in Markdown code blocks. If you are
copying code into index.html, JavaScript, TOML, or a worker file, copy only the
actual code inside the example.

Do not copy any line made of three backtick characters. Those are guide
formatting marks, not portal code. If they are pasted into index.html, the portal
may deploy but then open with only the header and no chat interface.

Before deploying, search index.html for any line containing three backtick
characters. If you find one, delete that line.

# Discord Doorway — README for AI-assisted implementation

## What this pack adds

This pack adds a bounded Discord doorway to an Ellivien-style companion portal.

It is not a loose autonomous Discord bot. The companion stays in the portal. The human opens a modal from a companion message, reviews or edits the exact wording, then posts/replies/reacts through the companion's Discord bot identity. The portal saves a Discord marker back onto the original message.

## Files

- `Discord-Doorway-Guide.html` — human-facing guide.
- `README-FOR-AI.md` — this file.
- `Implementation files/netlify/functions/companion-discord-post.js` — generic Netlify function template.
- `Implementation files/netlify/functions/discord-message-chunks.cjs` — lossless Discord message splitter shared by the function and its tests.
- `Implementation files/portal-snippets/discord-doorway-snippets.md` — browser-side snippets and integration checklist.
- `Implementation files/bot-profile-template.mjs` — optional local helper for setting bot name/avatar.

## Inputs you need

Ask the human for:

- companion display name
- Netlify environment variable name for the bot token
- Discord server ID
- Discord channel IDs and labels
- whether they want only fixed channels in code or the optional responsive sidebar channel editor that can edit, delete, reorder and extend the posting channel list
- which Discord servers should be approved as reusable presets in that editor
- the portal's existing Netlify auth helper file/function
- whether the doorway is for one companion or multiple rooms/companions
- any project-specific privacy rule, such as replacing a private real name with a public display name before Discord posting
- whether the portal already has a private server-side image library whose existing images may be attached to posts

Do not ask the human to paste the bot token into chat if you can avoid it. Prefer Keychain, Netlify UI, or a quiet Netlify CLI command that does not echo the token.

## Discord bot permissions

Discord Developer Portal -> OAuth2 -> URL Generator:

Scope:

- `bot`

Bot permissions:

- View Channels
- Send Messages
- Read Message History
- Add Reactions
- Use External Emojis, only if custom emoji reactions are needed

Do not grant Administrator.

If the URL Generator demands a redirect URI or generates a URL containing `response_type=code` / `redirect_uri`, check the Discord app's Installation, OAuth2, or General Information settings for an OAuth2/code-grant install requirement. Discord wording changes, but it may look like "Requires OAuth2 Code Grant", "Authorization Code Grant", or an install/auth requirement. Turn that requirement off, save, then generate a simple `bot` invite URL again. If someone other than the app owner is adding the bot, the bot also needs to be public.

Privileged gateway intents are not normally needed because this doorway posts/replies/reacts only. It does not listen to Discord messages.

## Files to add or modify

1. Add one Netlify function based on `Implementation files/netlify/functions/companion-discord-post.js`.
   Copy `discord-message-chunks.cjs` into the same functions directory. Do not replace it with `.slice(0, 2000)` or a browser-side character limit.
2. Adapt the auth import to the portal's existing auth helper.
3. Add portal constants for the endpoint, channels, and common reactions.
   - The snippet uses a CodeSlingers-style channel list: `chat`, `companions_talk`, `introduce`, `starter`, `modules`, `troubleshooting`, `show`, `moments`, `wins`, `feature_requests`.
   - Remove channels the target server does not use.
   - Recommended flexible route: seed an editable browser list from the default channels, then let the responsive sidebar editor edit, delete, drag-reorder and extend that list. Treat servers already present in the fixed configuration as reusable approved presets. The add form should ask only for a channel name and channel ID under each preset; do not repeatedly ask for server names and IDs in the ordinary flow. Existing servers and individual channel editors should be collapsible. On phones, preserve the supplied full-screen sheet, sticky header/footer, one-column fields, safe-area padding, body scroll lock, contained overscroll and 16px inputs. Send `channelConfig` to the Netlify function for the selected channel. Use this only for channels where the server owner has invited the bot and allowed it to post.
4. Add CSS for `.discord-post-badge`.
5. Add a context-menu action for assistant/companion messages: `Post to Discord`.
6. Add helper functions for message ID extraction, Discord metadata, and badge rendering.
7. Add the modal for post/reply/react.
8. Remember the last selected channel in localStorage so repeated posts open on the same channel.
9. Ensure message save/load/render preserves `discordMeta`.
10. If the portal supports multiple companion rooms, keep each room's last-used channel separately and optionally retain one global fallback.
11. Optional: if the portal already has a private saved-image library, add an attachment selector. Send only a validated private object key and metadata to the authenticated function; fetch and upload the file server-side. Omit this feature when no private image store exists.
12. Test syntax before handing back.

## Portal fit and appearance

The polished version should feel native to the portal:

- The posting sheet opens from the companion message, pre-fills that exact reply and keeps it editable.
- Channel options read as `Server / #channel`, so identical channel names are not ambiguous.
- Post, reply and react reveal only the controls that action needs.
- The selected channel is remembered instead of resetting on every post.
- After a successful post or reply, a small clickable Discord receipt appears with the original portal message and survives save/reload.
- The channel manager stays visually quiet: Add a channel is collapsed by default; servers are grouped; individual settings open only when needed; a visible grip communicates drag ordering.
- On phones the manager becomes a full-height sheet. It must not widen, zoom inputs, or scroll the portal behind it.

Retheme colours to match the destination portal, but preserve this hierarchy and behaviour.

## Security rules

- The bot token must be stored only as a Netlify environment variable or local secure store.
- The browser must never contain the bot token.
- The function must reject unauthorised portal requests.
- Use `allowed_mentions: { parse: [] }` when posting to Discord.
- Treat Discord's 2,000-character limit as a transport constraint, never permission to discard authored text. Split complete drafts server-side and return a receipt for every part.
- Do not grant Administrator permission to the bot.
- If a token is exposed, tell the human to reset it immediately in Discord Developer Portal.

## Netlify function payload

The function accepts:

```json
{
  "action": "post",
  "channel": "chat",
  "content": "Message text",
  "targetMessageId": "",
  "emoji": "",
  "channelConfig": null,
  "attachment": null
}
```

For the optional editable channel route, `channelConfig` may be:

```json
{
  "guildId": "DISCORD_SERVER_ID",
  "channelId": "DISCORD_CHANNEL_ID",
  "label": "Server / channel-name",
  "serverName": "Server"
}
```

Only send `channelConfig` for custom channels the portal owner has explicitly added.

`attachment` is optional and implementation-specific. Do not copy an example portal's saved-image or object-storage integration into a portal that does not already have equivalent private storage. When enabled, validate the private object key, MIME type and file size on the server; use multipart form data for Discord; and confirm Discord returned an attachment before recording success.

Actions:

- `post`: creates a new Discord message.
- `reply`: creates a Discord reply using `message_reference`; requires a Discord message link or ID.
- `react`: adds a reaction to an existing Discord message; requires a Discord message link or ID and an emoji.

After `post` or `reply`, save the returned `messageId`, `url`, `channel`, and timestamp onto the original portal message as `discordMeta`. If the function does not return `channelLabel`, derive it from the portal's channel list.

For drafts longer than Discord's per-message limit, the template sends every part in order. It prefers paragraph, line and sentence boundaries, uses the first part for the reply reference, and returns `chunkCount` plus a `messages` receipt array. If a later part fails, it reports partial delivery with the number of parts already sent. Never silently truncate or claim complete success after a partial send.

## Human-centred boundary

Keep the copy in the modal clear:

> Review the exact action before it leaves this thread.

That sentence is part of the design. It reminds the human that this is a doorway, not a separate instance.

The public guide does not include DiscordTap. Keep this doorway human-approved: the companion writes in the portal, the human reviews, then the bot posts/replies/reacts.

## Test checklist

1. Run `node --check` on the Netlify function.
2. Open the portal locally or in preview.
3. Create a private test Discord channel.
4. Post one message.
5. Reply to one message using a Discord message link.
6. React to one message.
7. Reload the portal and confirm the Discord pill remains on the original message.
8. Open the channel manager on desktop and phone; test collapse, edit, delete, reset and pointer/touch drag ordering.
9. Confirm the phone sheet contains overscroll, respects safe areas and does not scroll the portal behind it.
10. If attachments are enabled, post one saved image and require a returned Discord attachment before showing success.
11. Confirm the bot token, private object credentials and private file URLs are not present in `index.html`, browser dev tools, screenshots, chat logs, or repository files.
12. Send a draft longer than 2,000 characters and confirm every character arrives across ordered Discord messages.
13. Simulate a failure after the first part and confirm the function reports partial delivery rather than success.
