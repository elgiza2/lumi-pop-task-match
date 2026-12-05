# Roadmap

- [x] Import `elgiza2/repo-awaiting-cues` and rebrand app to STONE and currency to STON
- [x] Update community link to `https://t.me/stonerno` and save new Telegram bot token (`@Noveaibot`)
- [x] Update Monetag ad SDK to zone `12137490` (`show_12137490`)
- [x] Run unit tests and verify build logs
- [x] Register Telegram webhook on the new bot and verify live preview
- [x] Commit all changes
- [x] Redesign all 5 pages with Obsidian Stone & Molten Gold aesthetic
- [x] Replace Play Talon with Mikasa & Nors tasks in English and keep all app UI in English
- [x] Update welcome gift to $72 and verification/withdrawal fee to 0.3 GRAM
- [x] Run unit tests, check build, verify all 5 screens visually, and commit
- [x] Automatically credit the $72 welcome balance once at live prices
- [x] Replace STONE imagery and shared icons
- [x] Raise task and referral rewards to $5 and $7
- [x] Confirm /start photo and app button delivery to a real subscribed Telegram chat
- [x] Run tests and verify the updated app
- [x] Set each task reward to $5 and each qualified referral reward to $7
- [x] Update /start message with new image and automatic welcome credit
- [x] Redesign every app page to match the uploaded reference
- [x] Update /start app link and request publication of the completed changes
- [x] Remove emoji from the /start message and its buttons
- [x] Update the /start message image to the new purple and pink artwork
- [x] Fix the wallet connection problem reported from the TON Keeper screenshot
- [x] Point the wallet manifest at the published site (preview hosts answer 401/403 to wallets)
- [x] Remove the requested withdrawal-terms and disclaimer text from /start and the servers page
- [x] Create dedicated STONE database tables (stone_players, stone_verified_withdrawals, stone_referral_rewards) and switch server functions to them
- [x] Remove dots from bottom navigation and redesign all 5 pages + withdrawal box with a brand-new UI
- [x] Generate a clean landscape iOS 27.5 style image for the /start bot message and update bot-messages.ts
- [x] Hide the Step 1 / Step 2 / Step 3 progress bar from the withdrawal box
- [x] Add smooth page transition animation and sliding bottom-nav indicator animation
- [x] Fix page hydration mismatch / reload flicker on entry
- [x] Calculate welcome reward in USD (> $20) from Telegram account age and show first-entry welcome screen
- [x] Move the invite/share withdrawal step before the ads step
- [x] Rename app to Lumi and coin to LUMI, set new payout address
- [x] Full iOS-style clean redesign with animated background
- [x] Add two clean mini games
- [x] Replace all reward, server and bot welcome images with Lumi glass artwork
- [x] Telegram bot key saved securely and connected
- [x] Declutter pages, background-free images, real games (Lumi Flight, 2048)

- [x] Complete connected bot, /start photo, daily posts, persistent tasks and secure /101 admin
- [x] Verify receiving TON address in every payment flow without changing it

- [x] Direct secure bot configuration (no connector); luma belongs beside the bot token, not the payment address

- [x] Keep receiving address unchanged; luma is bot configuration label only

- [x] Update stable production bot, image, menu and wallet manifest links; verify /start photo

- [x] Format and publish first Pengu post with clear spacing and bold headings

- [x] Verify persistent game rewards and mining using a synthetic signed Telegram test account; remove test data
- [x] Verify admin task creation, editing, deletion and unauthorized access with a temporary test account
- [ ] Confirm published content pages are publicly reachable: stable production root currently returns Forbidden; latest public deployment needs confirmation
- [ ] Enable real withdrawals and payment/advertisement verification: requires a payout provider or signing service and verifiable payment/ad confirmations; no client flags grant entitlement

- [x] Upload /start Pengu JPEG bytes directly, remove text-only fallback, verify photo delivery to a real subscriber

- [x] Add public TON metadata endpoint and accessible icon; verify local manifest and icon return 200 and wallet chooser opens
- [ ] Verify phone wallet pairing after publishing the latest endpoint: external dev endpoint was still on older deployment when checked

- [ ] Replace ad SDK with zone 12414832, add ad actions across screens and ad tasks
- [ ] Require exactly two completed ads; qualify referrals on account verification, not withdrawal
- Verification fee 0.22 GRAM, min withdrawal 150, new withdraw sheet, real GRAM icon
- Withdraw sheet: one step at a time; 150 minimum LUMI only, shown last
- Home redesign + new penguin images (home, refer, tasks); games = two image cards; new withdraw currency picker
- Instant navigation: cache data locally, preload images, keep background/glass

## My Age reference redesign
- [x] Build dark iOS-style shell and five-tab navigation
- [x] Mining home, generated image cards, spin preview, wallet and fixed 25-day countdown
- [x] Users/channels rankings UI, 30,000 GRAM contest split 15,000 each, channel draft and addition explanation
- [x] Withdrawal pass design; no eligibility thresholds or entitlements added
- [x] Combined referrals and tasks screen with existing verified actions
- [x] Bot-avatar character carousel and app-wide animated Heatwave themes; selection persists
- [x] 64 tests passed; mobile/desktop navigation, theme persistence, spin preview and wallet chooser verified
- [x] Continue frontend only after user requested no more database work
- [ ] Live channel registration/scoring and twice-daily publishing — deferred by user
- [ ] Withdrawal-pass eligibility and reward spins — awaiting later user rules and server work
- [ ] Character mining boosts and abilities — deferred by user
- [ ] Channel schema policy/index follow-up — migration declined; existing service-only tables deny browser access
- [x] Save requested changes with a descriptive commit

## Visual rebuild after reference feedback
- [x] Rebuild home, spin, pass, rankings, referrals and character presentation
- [x] Make Heatwave visible and verify genuine animated avatars
- [x] Replace card artwork and verify small phone and desktop layouts
- [x] Run relevant tests, inspect preview and commit frontend-only changes

## Characters and Earn refinement
- [x] Full-page character swipe, minimal feature icons and improved character selector
- [x] Collapsible character-page navigation and paid-character purchase presentation
- [x] Rename Friends to Earn and redesign animated referrals/tasks tabs with task artwork and Go actions
- [x] Verify mobile/desktop interactions and relevant tests, then commit
- [ ] Activate character purchases and actual abilities — deferred with database work; catalogue remains display-only
- [x] Expand character collection with paid prices spanning 3–5000 GRAM and varied display-only abilities

## CEYO page refinement
- [x] Compact navigation with all five destinations visible; polish character perks and GRAM purchase icon
- [x] Simplify home, Pass, rankings, wallet and spin; improve page transitions
- [x] Simplify tasks and invitation actions; add task submission entry
- [x] Verify screens and tests; save changes
- [ ] Connect admin-uploaded task images, configurable Pass requirements, verified Pass badges/user characters in live rankings, 1 GRAM campaign payments targeting 1000 users, and single-use referral spins — blocked by the earlier database deferral; no financial entitlement is granted by the preview

- [x] Confirmed: adding a task costs 1 GRAM and targets 1000 users; new Aura imagery applied

## CEYO full refinement and activation
- [x] Remove green/yellow; use uploaded Suno reference grainy Aura artwork without backgrounds
- [x] Reduce character rendering lag; merge understandable abilities and purchase action
- [x] Merge referrals/tasks; move link-only task addition above tasks
- [x] Redesign home, Pass, rankings, all spin modes; remove Games action
- [x] Configure Telegram communities and securely saved bot token
- [x] Activate verified GRAM payments and paid spins after currency, prices, prize rules are confirmed
- [x] Connect admin-managed task/Pass artwork and requirements, leaderboard companions and verified referral spins
- [x] Verify mobile/desktop, tests and commit
- [x] Native TON payment verification labeled GRAM; user delegated spin pricing and reward probability design
- [x] Keep referral area compact and give tasks visual priority
- [x] Use only original bot-avatars characters, never generated replacement robots
- [ ] Add admin screens for Pass requirements and paid campaign review — backend actions exist; admin presentation still needed

## Home and artwork polish
- [x] Refine home layout with coordinated blue-violet artwork and working navigation
- [x] Present a clean background-free gold Pass and polish character feature icons
- [x] Check mobile/desktop pages, character gestures, artwork loading and relevant tests

## My Age-style home, Pass and Fabric characters
- [x] New home, settings sheet, story share, full Friends page; Pass in gold card style
- [x] Top: removed split text and image, TON prizes 5000/3000/2000 beside winners
- [x] Characters: Fabric, Ghost free, big upgrade figures, smooth switching
- [x] Add task with name, link and audience tiers; publishes after confirmed payment
- [x] GradientASCII background; ghost icon in app, wallet and bot; new /start image and coin
- [ ] Connect mining.ceyo.app — domain is held by another Lovable workspace and must be released first
- [ ] Character upgrades are shown but not yet applied to mining or spins

## Requested activation and clean presentation
- [ ] Clean home header/actions/prize/promotional cards and add a real Roadmap page
- [ ] Redesign image-free referrals, podium spacing, stationary light gold Pass and CEYO wallet icon
- [ ] Enforce 0.1 TON, community membership and one verified friend for a 50,000-capacity Pass
- [ ] Apply owned-character mining/spin/reward upgrades with truthful availability and NFT roadmap status
- [ ] Theme entire app per character and reposition notifications
- [ ] Extend authorized /101 admin with payment history and bot entry; refresh start photo/bold/custom emojis
- [ ] Run rule tests and browser flows; commit all changes

## Dec 2026 owner requests
- [x] Close withdrawals
- [x] Clean roadmap with real Dec 2026 → 2027 timeline
- [x] Story share with custom image and the user's invite link
- [x] Clean image-free Spins page
- [x] Real users in Top (ranked by friends, then balance)
- [x] Working channel registration and channel invite counting
- [x] Characters cheapest first, cleaner perks
- [x] Cleaner Pass requirements with background-free icons; home icon tiles

## New independent CEYO application
- [x] Fresh isolated CEYO tables and functions without importing player balances
- [x] Clean home image cards and pure black dark background
- [x] Rankings with names, photos and clickable channels
- [ ] Automatic channel registration on bot promotion — code ready; waits on TELEGRAM_BOT_TOKEN secret and webhook registration
- [x] Tests, browser verification and commit
