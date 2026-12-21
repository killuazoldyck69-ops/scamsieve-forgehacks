# ScamSieve

**Four agents read the message before you act.**

A suspicious SMS lands: *"URGENT! Your account will be blocked within 2 hours.
Verify now and share the OTP…"* In my family group chats, messages like this
arrive every week — fake bank alerts, parcel-fee traps, prize bait. The people
most targeted are the least likely to spot a typosquatted domain at a glance.

ScamSieve is a second pair of eyes. Paste the message (and the sender, if you
have it) and four specialist agents inspect it together:

| Agent | What it checks |
|---|---|
| **The Linguist** | Urgency, threats, too-good rewards, secrecy demands, authority costumes, shouting |
| **The Link Inspector** | Typosquatted brands, brand-stuffed domains, shorteners, raw-IP links, punycode, risky TLDs, `@` tricks, buried subdomains |
| **The Identity Checker** | Free mailboxes posing as banks, brand names in display names instead of domains, personal numbers claiming to be official |
| **The Request Auditor** | Asks for OTPs, PINs, gift cards, crypto, remote-access installs, payment-detail changes, documents |

A coordinator merges their scores (weighted, with a corroboration bonus when
several agents independently flag the same message) into one 0–100 risk score,
a plain-language verdict, the evidence ranked strongest-first, concrete next
steps, and a safe reply you can copy.

## Privacy by design

Everything runs **on your device**. There is no server, no account and no
upload — the message you paste never leaves the browser, which matters when
the message itself contains sensitive details. It also works fully offline.

## Try it

Open `index.html` in any browser. Four built-in samples (bank OTP scam,
delivery-fee trap, prize bait, and an ordinary school notice) show the range
from **87/100 — almost certainly a scam** down to **0/100 — no strong signals**.

## Tests

```bash
node test/test_sieve.js   # 10 tests, no dependencies
```

The analysis core (`sieve.js`) is plain JavaScript with zero dependencies and
runs identically in the browser and in Node.

## Honest limits

ScamSieve reads patterns; it cannot guarantee a message is safe, and a
well-written scam with a clean link can score low. That is why every verdict —
even a green one — ends with the same advice: verify through the official app
or a number you already trust, and never share codes.

## Built for ForgeHacks December 2026

Track: **AI + Cybersecurity**. Built new during the hackathon window
(December 2026) as a solo student entry. The multi-agent design — four
specialists plus a coordinator — is the core of the project, not a wrapper:
each agent is independently testable, and their agreement is treated as
evidence in its own right.
