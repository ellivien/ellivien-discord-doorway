# Security policy

Do not report bot tokens, portal credentials, private conversation content, personal information or live Discord server/channel identifiers in a public issue.

Deployers must:

- keep bot tokens in server-side environment variables or an equivalent secure store;
- authenticate the posting endpoint;
- allowlist or deliberately approve destination channels;
- retain `allowed_mentions: { parse: [] }` unless they implement a narrower reviewed policy;
- grant only the required Discord permissions, never Administrator;
- reset any token that may have been exposed; and
- test with a private channel before enabling wider use.

The editable channel list is a convenience, not an access-control bypass. A bot can only be used in servers and channels where it has been invited and explicitly permitted.

Use GitHub's private vulnerability-reporting route for sensitive reports.
