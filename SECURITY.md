# Security policy

## Scope and status

LEO.AI is a community-built **prototype**, not a government-affiliated service. Its complaint records currently live in the user's browser via `localStorage`, and sample records demonstrate the interface. It is not suitable for production use with sensitive civic reports until backend storage, access controls, and privacy protections are implemented.

## Optional AI gateway

The default build uses local responses. Set VITE_ENABLE_AI=true only when an authenticated same-origin proxy is ready. This sends chat and report text to Groq. Inform users before enabling it.

1. Run `node server/gateway.mjs` with server-only GROQ_API_KEY and a separate random LEO_PROXY_TOKEN of at least 32 characters. Never expose either value through Vite.
2. Route POST /api/ai to 127.0.0.1:8787 only after checking the user's session and origin. Strip incoming Authorization and inject Bearer followed by the proxy token upstream. Keep the gateway private. Use HTTPS and enforce per-user limits at the proxy.
3. The gateway enforces an additional 20 requests per minute per process. Missing credentials or provider failures leave local fallback available. Disable the switch and rebuild to roll back.
4. Revoke any previously browser-exposed keys, including keys in older deployments. Clear cached builds and redeploy. Run `node --test server/gateway.test.mjs` with no provider credentials.

## Data handling

- The prototype stores complaint information in browser `localStorage`, not a shared database.
- Data is not reliably backed up or synchronized across devices.
- Do not put names, phone numbers, exact home addresses, or other sensitive personal information into demonstration reports.
- Maps and address lookups may send searches to third-party OpenStreetMap/Nominatim services, according to their own policies.
- Demo status entries are not official updates.

## Reporting a vulnerability

Please **do not** post active secrets, private personal data, or exploitable details in a public GitHub issue.

Contact the repository owner privately through their GitHub profile or use GitHub's private vulnerability reporting feature if it is enabled. Include reproduction steps, affected component, expected and actual behavior, and possible impact. Do not test against other people's accounts or data.

## Before production deployment

- [ ] Move all AI provider calls and credentials to a protected server-side service
- [ ] Add server-side authentication, authorization and request throttling
- [ ] Implement secure shared persistence with privacy and deletion controls
- [ ] Audit personal-data collection and third-party data transfers
- [ ] Add security and accessibility tests
- [ ] Clearly distinguish demonstrations from official reports
