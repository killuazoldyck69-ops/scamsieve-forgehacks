# ForgeHacks December 2026 — submission pack

Deadline: **Dec 27, 2026, 12:00 PM ET = Dec 27, 2026, 11:00 PM Bangladesh.**
Event: https://forgehacks-december-2026.devpost.com/
Registered solo, student. Do not submit from this pack without checking the
live Devpost form fields first.

Verified from the official page (Dec 21, 2026):
- Tracks: AI + Education, AI for Social Good, AI + Cybersecurity, Open Innovation.
  Every project is also eligible for overall prizes.
- Submit: title + short description, one track, public demo video ≤3 min
  (YouTube/Vimeo), public GitHub repo with README, written description
  (problem/users, technical approach + how AI is used, real-world impact,
  what was added during the event), screenshots/deployment link recommended.
  Missing video or code = not eligible.
- Cash: 1st place $93 cash (rest credits/memberships); Vixentio Prize $100
  cash for best use of several AI coding agents working together — explicitly
  including a project that itself coordinates them; Adaption Prize $100 cash.
  2nd/3rd and track prizes are credits/recognition, not cash.
- Students anywhere, 13+, teams 1–4, solo welcome. Project mainly built
  during the hackathon (building Dec 20–27). AI coding tools allowed; judges
  score how the project itself uses AI separately. Winners Jan 3, 2027;
  prizes delivered by Jan 15, 2027.

## Project title
ScamSieve — four agents read the message before you act

## Track
AI + Cybersecurity (also a natural fit for the Vixentio Prize: the project
itself coordinates four specialist agents plus a coordinator)

## Short description (paste-ready)
Paste a suspicious SMS, email or chat message and four specialist agents
inspect it together — pressure language, links, sender identity, and what it
asks you to do — then hand you one clear verdict with the evidence in plain
language. Everything runs on your device; the message is never uploaded.

## Written description (paste-ready)

### Problem and target users
Fake bank alerts, parcel-fee traps and prize bait land in family group chats
every week. In Bangladesh, mobile-money scams (fake bKash/Nagad support asking
for OTPs) are a daily threat, and the people most targeted — parents,
grandparents, first-time smartphone users — are the least likely to spot a
typosquatted domain or a free mailbox posing as a bank. Existing spam filters
silently block some messages but teach nothing, and they cannot judge a
message someone forwards to you asking "is this real?"

### What I built
ScamSieve is a second pair of eyes. You paste the message (and the sender, if
you have it) and four specialist agents inspect it in parallel:

- The Linguist scores urgency, threats, too-good rewards, secrecy demands
  and authority costumes.
- The Link Inspector dissects every URL: one-letter-off brand domains
  (Levenshtein typosquatting), brand-stuffed domains, shorteners hiding the
  destination, raw-IP links, punycode, high-abuse TLDs, @ tricks and buried
  subdomains.
- The Identity Checker catches free mailboxes posing as organisations, brand
  names in display names instead of domains, and personal numbers claiming
  to be official.
- The Request Auditor flags what the message wants: OTPs, PINs, gift cards,
  crypto, remote-access installs, payment-detail changes, ID photos.

A coordinator merges the four scores — weighted, with a corroboration bonus
when several agents independently flag the same message, because their
agreement is evidence in itself — into a 0–100 risk score, a plain-language
verdict, the evidence ranked strongest-first, concrete next steps, and a safe
reply you can copy instead of engaging with the scammer.

### How AI is used
The multi-agent design is the core, not a wrapper. Each agent is an
independent, testable specialist with its own scoring; the coordinator
reasons over their combined evidence the way a small fraud team would — one
loud signal is not averaged into silence, and independent agreement raises
confidence. I deliberately kept the agents deterministic and on-device
instead of calling a cloud model: the message being checked often contains
sensitive details, the people who need this most may be offline or on cheap
data, and every point of the score must be explainable to a non-technical
user ("it asks for a one-time code — real banks never do that"), which a
black-box score cannot do.

### Impact
Anyone can check a forwarded message in seconds, learn *why* it is dangerous
from the evidence list, and forward the verdict back to the family group
before someone pays. The built-in samples (bank OTP scam scoring 87/100,
delivery-fee trap 48, prize bait 44, ordinary school notice 0) double as a
tiny teaching set. Because it is a single static page with zero dependencies,
a school, bank or community group can host or share it as-is.

### Built during the hackathon
Everything — the four agents, coordinator, UI, tests and demo — was built new
during the ForgeHacks window (December 2026). No earlier project was reused.
AI coding tools helped write code, as the rules allow; the project itself is
the multi-agent system described above.

### Honest limits
ScamSieve reads patterns; it cannot guarantee a message is safe, and a
well-written scam with a clean link can score low. Every verdict, even a
green one, ends with the same advice: verify through the official app or a
number you already trust, and never share codes.

## Links
- GitHub: https://github.com/killuazoldyck69-ops/scamsieve-forgehacks
- Try it: open `index.html` from the repo (single static page, works offline)
- Demo video: upload `demo/scamsieve-demo.mp4` (64 seconds, captioned, no
  face) to YouTube and paste the link; thumbnail `demo/thumbnail.png`
- Screenshot: `demo/screenshot.png`

## Judge instructions
Open index.html, click the four sample buttons (bank OTP scam → 87/100,
delivery trap → 48, prize bait → 44, school notice → 0), then paste any
suspicious message of your own. Tests: `node test/test_sieve.js` (10/10,
no dependencies).

## Before submitting checklist
- [ ] Demo uploaded to YouTube/Vimeo public, link pasted (≤3 min: yes, 64s)
- [ ] Repo public, README renders
- [ ] Track = AI + Cybersecurity selected
- [ ] Screenshot uploaded
- [ ] Submit before Dec 27, 2026, 11:00 PM Bangladesh
