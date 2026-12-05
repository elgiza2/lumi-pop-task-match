<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Welcome balance is disabled; server-owned balances start at zero to respect removal of the bonus.
- Keep generated STONE imagery in asset pointers and reuse the shared mint mark across navigation and balances so branding stays consistent.
- Use shared reward-image pointers for game artwork across the five screens; global semantic tokens control the reference-inspired theme.

- Mini games live in src/components/games; best scores are local while reward balances are server-owned, replay-verified, single-use per issued session and capped by UTC day.
- Telegram identity comes only from signed initData or authenticated webhook deliveries; privileged data stays in server-only helpers.
- Admin task writes require a database admin role or a freshly verified Telegram community owner; the /101 UI is not an authorization boundary.
- Bot credentials use encrypted environment secrets; the bot label is separate and never alters the token.
- Wallet submissions are pending payments, not verified ownership or withdrawal eligibility.

- Telegram welcome photos upload JPEG bytes and fail retryably instead of substituting text, so gated image URLs cannot silently remove the requested photo.
- TON wallet metadata uses a public API manifest and public asset pointer icon; preview connections use the stable dev API because regular pages may be hosting-gated.
- Query data for mining, tasks, prices and referrals is mirrored to localStorage (src/lib/query-cache.ts) so pages paint instantly; the server stays the source of truth and refreshes it.
- The background video and noise filter render once in __root, never per page, so navigation doesn't reload them.

- The experience uses a root-mounted character theme provider and React Bits Heatwave; keep browser-only avatars and WebGL lazy behind ClientOnly so SSR remains safe.
- Main navigation has five destinations; referrals and tasks share a reusable task section, and financial entitlements must not be granted by preview interactions.
- Campaign countdowns use a fixed shared start timestamp, never a per-visitor start, so reloads preserve the listing deadline.
- Render avatars through the shared client-only Companion boundary using the library's native palette; background colors must not darken character artwork.
- Character browsing uses full-slide Embla gestures; purchase presentation stays separate from verified ownership and mining rewards to prevent preview purchases granting entitlements.
- Keep the root navigation mounted and collapse it only on the character screen; shared task artwork and actions must remain consistent on both task destinations.

- Campaign submission drafts stay separate from admin-published tasks; browser drafts cannot charge fees, publish campaigns, issue Passes or credit referral spins, so deferred integrations never create financial entitlements.

- Paid GRAM entitlements use native TON transfers with server-created memo invoices, network verification and atomic settlement; wallet approval alone never grants items.
- Spin prizes are selected server-side; referral spins are consumed once per verified referral, and the browser only animates committed results.
- Use the shared CharacterMark glyph for companion navigation and shortcuts, keeping character identity consistent without extra WebGL instances.
- Keep homepage artwork shared with destination pages through asset pointers; presentation-only changes must preserve mining and payment authorization.
- The app background is React Bits GradientASCII mounted once in ThemeProvider (lazy, client-only); it replaced Heatwave.
- All application tables and RPCs use the ceyo_v2_ namespace, including roles; legacy tables are never read or modified so this application has independent balances and entitlements.
- Paid task campaigns publish straight into the dedicated tasks table inside the dedicated settlement RPC, so a task appears only after network-verified payment.
- Telegram my_chat_member deliveries register channels only after live bot publishing and actor admin checks; public avatar routes return image bytes without exposing bot credentials.
- Browser query persistence and character selection use a versioned app namespace so imported cache cannot display legacy balances.
- The free character is defined once as FREE_CHARACTER in character-purchase.ts; server ownership checks use it.
- Rankings and channel registration live in src/lib/community.*; channels are verified via Telegram (bot admin + caller admin) and channel invites use the `ch<uuid-hex>` start payload, bound only for brand-new players — keeps channel scores tamper-resistant.
- Character page sorts a copy of `characters` by price; the shared `characters` order stays untouched because other screens index it.
