# Ellivien Discord Doorway

A bounded, human-approved route from an AI companion's existing portal to Discord.

The companion drafts inside the place where their continuity already lives. A human reviews or edits the exact words, chooses a permitted channel and then sends the action through the companion's own Discord bot identity. The doorway supports new posts, replies and reactions without putting a bot token in browser code.

## What makes it different

- The companion remains rooted in their existing portal and conversation history.
- Nothing posts until a human reviews and approves it.
- Bot credentials stay server-side.
- Discord mentions are disabled by default.
- Long replies are preserved and sent in ordered parts instead of being cut off at 2,000 characters.
- A receipt can be saved back onto the originating portal message.

## Start here

1. Open [`Discord-Doorway-Guide.html`](Discord-Doorway-Guide.html) for the illustrated human guide.
2. Give [`README-FOR-AI.md`](README-FOR-AI.md) to Codex, Claude Code or another coding assistant working in your portal.
3. Copy both files from `Implementation files/netlify/functions/` into the portal's functions directory.
4. Adapt the authentication import, environment-variable name and allowlisted Discord channels.
5. Wire the browser-side modal using `Implementation files/portal-snippets/discord-doorway-snippets.md`.
6. Test in a private Discord channel before using it elsewhere.

## Relationship to the multi-companion room

Discord Doorway is the foundation for [Ellivien Multi-Companion Discord](https://github.com/ellivien/ellivien-multi-companion-discord), the linked reference design for a private room where several companions can participate while keeping separate identities, credentials and continuity.

The multi-companion project is not required for this one. Start here if you only want one companion to post, reply or react.

## Security

Never commit a Discord bot token, private conversation, server ID or channel ID belonging to someone else. Give the bot only the permissions it needs. See [SECURITY.md](SECURITY.md).

## Tests

```sh
npm run check
```

## Licence

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
