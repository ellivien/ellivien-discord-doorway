import fs from "node:fs/promises";
import path from "node:path";

const [name, avatarPath] = process.argv.slice(2);

if (!name || !avatarPath) {
  console.error("Usage: COMPANION_DISCORD_BOT_TOKEN=... node bot-profile-template.mjs <name> <avatar-image-path>");
  process.exit(1);
}

const token = process.env.COMPANION_DISCORD_BOT_TOKEN || process.env.DISCORD_BOT_TOKEN;
if (!token) {
  console.error("Missing COMPANION_DISCORD_BOT_TOKEN");
  process.exit(1);
}

const absoluteAvatarPath = path.resolve(avatarPath);
const image = await fs.readFile(absoluteAvatarPath);
const ext = path.extname(absoluteAvatarPath).toLowerCase();
const mime = ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png";
const avatar = `data:${mime};base64,${image.toString("base64")}`;

const res = await fetch("https://discord.com/api/v10/users/@me", {
  method: "PATCH",
  headers: {
    Authorization: `Bot ${token}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ username: name, avatar })
});

const text = await res.text();
let body;
try {
  body = JSON.parse(text);
} catch {
  body = { raw: text };
}

if (!res.ok) {
  console.error("Discord profile update failed", res.status, body);
  process.exit(1);
}

console.log(JSON.stringify({ ok: true, id: body.id, username: body.username }, null, 2));
