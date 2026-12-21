"use strict";
const assert = require("assert");
const S = require("../sieve.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok -", name); }

check("bank OTP sample is almost certainly a scam", () => {
  const s = S.SAMPLES[0];
  const r = S.analyse(s.text, s.sender);
  assert.ok(r.score >= 65, "score " + r.score);
  assert.strictEqual(r.verdict, "Almost certainly a scam");
  assert.ok(r.evidence.some(e => /one-time code/i.test(e.label)));
  assert.ok(r.evidence.some(e => /Free mailbox/i.test(e.label)));
});

check("delivery fee trap scores high", () => {
  const s = S.SAMPLES[1];
  const r = S.analyse(s.text, s.sender);
  assert.ok(r.score >= 40, "score " + r.score);
});

check("prize bait with shortener scores high", () => {
  const s = S.SAMPLES[2];
  const r = S.analyse(s.text, s.sender);
  assert.ok(r.score >= 40, "score " + r.score);
  assert.ok(r.evidence.some(e => /Shortened/i.test(e.label)));
});

check("ordinary school notice stays low", () => {
  const s = S.SAMPLES[3];
  const r = S.analyse(s.text, s.sender);
  assert.ok(r.score < 18, "score " + r.score);
  assert.strictEqual(r.verdict, "No strong scam signals");
});

check("typosquat domain is caught", () => {
  const r = S.analyse("Login here: https://paypa1.com/login", "");
  assert.ok(r.evidence.some(e => /One-letter-off|Brand name/i.test(e.label)));
});

check("raw IP link is caught", () => {
  const r = S.analyse("Verify at http://185.220.10.4/verify now", "");
  assert.ok(r.evidence.some(e => /raw IP/i.test(e.label)));
});

check("gift card request is caught", () => {
  const r = S.analyse("Please buy a gift card and send the numbers, keep this secret.", "");
  assert.ok(r.evidence.some(e => /gift cards/i.test(e.label)));
});

check("empty message does not crash and scores low", () => {
  const r = S.analyse("", "");
  assert.strictEqual(r.score, 0);
  assert.strictEqual(r.agents.length, 4);
});

check("every agent reports, coordinator weights sum to 1", () => {
  const sum = Object.values(S.WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
  const r = S.analyse("hello", "");
  assert.deepStrictEqual(r.agents.map(a => a.agent),
    ["Linguist", "Link Inspector", "Identity Checker", "Request Auditor"]);
});

check("url extraction finds bare and full links", () => {
  const urls = S.extractUrls("see https://example.com/a and secure-login.xyz/verify ok");
  assert.ok(urls.length >= 2, urls.join(","));
  assert.strictEqual(S.parseHost("https://www.Example.com/x"), "example.com");
});

console.log("\n" + passed + " tests passed");
