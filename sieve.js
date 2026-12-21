/*
 * ScamSieve core — four specialist agents inspect one suspicious message,
 * a coordinator merges their evidence into a single verdict.
 * Runs in the browser and in Node (tests). No network, no dependencies:
 * the message never leaves the device.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ScamSieve = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------- helpers ----------
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  function levenshtein(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d.push([i]);
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[m][n];
  }

  var BRANDS = ["paypal", "amazon", "apple", "microsoft", "google", "facebook",
    "instagram", "netflix", "binance", "coinbase", "bkash", "nagad", "daraz",
    "pathao", "dhl", "fedex", "usps", "steam", "whatsapp", "telegram"];
  var SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly",
    "is.gd", "ow.ly", "shorturl.at", "rebrand.ly"];
  var RISKY_TLDS = ["xyz", "top", "click", "loan", "win", "gq", "tk", "ml", "cf",
    "buzz", "rest", "quest", "sbs", "cfd", "bond"];
  var FREE_MAIL = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
    "proton.me", "icloud.com", "aol.com", "mail.com", "yandex.com"];

  function extractUrls(text) {
    var re = /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+/gi, out = [], m;
    while ((m = re.exec(text)) !== null) out.push(m[0].replace(/[.,;!?]+$/, ""));
    // bare domains like secure-login.example.xyz/verify
    var re2 = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)+\/(?:[^\s<>"')\]]*)/gi;
    while ((m = re2.exec(text)) !== null) {
      var u = m[0].replace(/[.,;!?]+$/, "");
      if (!out.some(function (x) { return x.indexOf(u) !== -1; })) out.push(u);
    }
    return out;
  }

  function parseHost(url) {
    var s = url.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
    var host = s.split(/[\/?#]/)[0].split("@").pop().split(":")[0].toLowerCase();
    return host;
  }

  function finding(agent, points, label, detail) {
    return { agent: agent, points: points, label: label, detail: detail };
  }

  // ---------- Agent 1: The Linguist (pressure language) ----------
  function linguist(text) {
    var t = " " + text.toLowerCase() + " ", f = [], score = 0;
    var groups = [
      [22, "Urgency pressure", ["urgent", "immediately", "act now", "within 24 hours",
        "within 2 hours", "expires today", "last chance", "final warning",
        "right now", "before it is too late", "hurry"]],
      [24, "Threat language", ["account will be closed", "account suspended",
        "will be blocked", "legal action", "arrest", "police case", "frozen",
        "permanently deleted", "deactivated"]],
      [18, "Too-good reward", ["you have won", "you won", "congratulations",
        "free iphone", "prize", "lottery", "claim your reward", "bonus waiting",
        "selected winner", "cashback of"]],
      [16, "Secrecy demand", ["do not tell", "don't tell", "keep this secret",
        "do not share this with anyone", "between us", "confidential task"]],
      [12, "Authority costume", ["dear customer", "dear user", "valued customer",
        "official notice", "security department", "support team", "admin team"]],
      [10, "Shouting / formatting bait", ["!!!", "100% guaranteed", "risk free",
        "risk-free", "double your money", "guaranteed profit"]]
    ];
    groups.forEach(function (g) {
      var hits = g[2].filter(function (p) { return t.indexOf(p) !== -1; });
      if (hits.length) {
        var pts = g[0] + Math.min(8, (hits.length - 1) * 4);
        score += pts;
        f.push(finding("Linguist", pts, g[1],
          "Phrases like “" + hits.slice(0, 3).join("”, “") + "” push you to act before thinking."));
      }
    });
    var caps = (text.match(/\b[A-Z]{4,}\b/g) || []).length;
    if (caps >= 3) {
      score += 8;
      f.push(finding("Linguist", 8, "ALL-CAPS shouting",
        caps + " shouted words — real banks and schools rarely write like this."));
    }
    return { agent: "Linguist", role: "Reads pressure, threats and bait language",
             score: clamp(score, 0, 100), findings: f };
  }

  // ---------- Agent 2: The Link Inspector ----------
  function linkInspector(text) {
    var urls = extractUrls(text), f = [], score = 0;
    if (!urls.length) {
      return { agent: "Link Inspector", role: "Dissects every link in the message",
               score: 0, findings: [finding("Link Inspector", 0, "No links found",
                 "Nothing clickable to inspect — judge this one on words and requests.")] };
    }
    urls.slice(0, 5).forEach(function (url) {
      var host = parseHost(url), parts = host.split(".");
      var tld = parts[parts.length - 1];
      var core = parts.length >= 2 ? parts[parts.length - 2] : host;
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
        score += 30;
        f.push(finding("Link Inspector", 30, "Link is a raw IP address",
          host + " — real services use names, not bare numbers."));
      }
      if (host.indexOf("xn--") !== -1) {
        score += 30;
        f.push(finding("Link Inspector", 30, "Punycode lookalike domain",
          host + " hides lookalike letters behind xn-- encoding."));
      }
      if (SHORTENERS.indexOf(host) !== -1) {
        score += 18;
        f.push(finding("Link Inspector", 18, "Shortened link hides destination",
          host + " conceals where you will actually land."));
      }
      if (RISKY_TLDS.indexOf(tld) !== -1) {
        score += 14;
        f.push(finding("Link Inspector", 14, "High-abuse domain ending",
          ".”" + tld + " domains are cheap and heavily used for throwaway scam sites."));
      }
      if (parts.length >= 4) {
        score += 12;
        f.push(finding("Link Inspector", 12, "Buried subdomain trick",
          host + " stacks subdomains so the real owner hides at the end."));
      }
      if (/^http:\/\//i.test(url)) {
        score += 10;
        f.push(finding("Link Inspector", 10, "Not encrypted (http)",
          "A login or payment page over plain http is never legitimate."));
      }
      if (url.indexOf("@") !== -1 && url.indexOf("@") < url.indexOf("/", 8)) {
        score += 20;
        f.push(finding("Link Inspector", 20, "@ trick in link",
          "Everything before @ is decoration; the browser goes to what follows it."));
      }
      BRANDS.forEach(function (b) {
        if (core === b) return;
        var squashed = core.replace(/[-_]/g, "");
        if (squashed.indexOf(b) !== -1 && squashed !== b) {
          score += 26;
          f.push(finding("Link Inspector", 26, "Brand name stuffed in domain",
            "“" + host + "” borrows the name " + b + " but is not " + b + "."));
        } else if (core.length >= 5 && levenshtein(core, b) === 1) {
          score += 28;
          f.push(finding("Link Inspector", 28, "One-letter-off brand domain",
            "“" + host + "” is one letter away from " + b + " — classic typosquatting."));
        }
      });
      ["login", "verify", "secure", "update", "confirm", "unlock", "wallet",
       "support", "billing", "refund"].forEach(function (w) {
        if (core.indexOf(w) !== -1 && core !== w) {
          score += 8;
          f.push(finding("Link Inspector", 8, "Action word glued into domain",
            "“" + host + "” uses “" + w + "” to look like an official action page."));
        }
      });
    });
    if (!f.length) f.push(finding("Link Inspector", 0, "Links look ordinary",
      urls.length + " link(s) checked, no known tricks spotted. Still type addresses yourself for banking."));
    return { agent: "Link Inspector", role: "Dissects every link in the message",
             score: clamp(score, 0, 100), findings: f };
  }

  // ---------- Agent 3: The Identity Checker ----------
  function identityChecker(text, sender) {
    var f = [], score = 0, t = text.toLowerCase();
    var s = (sender || "").trim().toLowerCase();
    if (s) {
      var emailMatch = s.match(/[\w.+-]+@([\w-]+\.[\w.]+)/);
      if (emailMatch && FREE_MAIL.indexOf(emailMatch[1]) !== -1) {
        var claimsOrg = BRANDS.some(function (b) { return t.indexOf(b) !== -1; }) ||
          /(bank|support|security|official|admin|service)/.test(s);
        if (claimsOrg) {
          score += 30;
          f.push(finding("Identity Checker", 30, "Free mailbox posing as an organisation",
            "Sender uses " + emailMatch[1] + " — a real bank or company writes from its own domain."));
        }
      }
      if (/^\+?\d[\d\s-]{6,}$/.test(s) && /(bank|official|support)/.test(t)) {
        score += 14;
        f.push(finding("Identity Checker", 14, "Ordinary number claiming to be official",
          "Banks use registered short codes, not a personal-looking mobile number."));
      }
      BRANDS.forEach(function (b) {
        if (s.indexOf(b) !== -1 && s.indexOf(b + ".") === -1 && s.indexOf("@" + b) === -1) {
          score += 16;
          f.push(finding("Identity Checker", 16, "Brand name in sender, not in domain",
            "Anyone can type “" + b + "” as a display name; only the domain proves identity."));
        }
      });
    } else {
      f.push(finding("Identity Checker", 0, "No sender given",
        "Add the sender address or number for an identity check."));
    }
    if (/(i am|this is|calling from).{0,30}(bank|police|support|security)/.test(t)) {
      score += 12;
      f.push(finding("Identity Checker", 12, "Self-declared authority",
        "The message announces who it is instead of proving it — verify through a number you already trust."));
    }
    return { agent: "Identity Checker", role: "Checks whether the sender is who they claim",
             score: clamp(score, 0, 100), findings: f };
  }

  // ---------- Agent 4: The Request Auditor ----------
  function requestAuditor(text) {
    var t = " " + text.toLowerCase() + " ", f = [], score = 0;
    var asks = [
      [40, "Asks for a one-time code", ["otp", "one-time code", "verification code",
        "6-digit code", "code we sent", "share the code", "tell me the code"]],
      [40, "Asks for password or PIN", ["your password", "your pin", "pin number",
        "login details", "card number and cvv", "cvv"]],
      [34, "Asks for gift cards / crypto / wire", ["gift card", "itunes card",
        "bitcoin", "usdt", "crypto wallet", "wire transfer", "western union"]],
      [30, "Asks to install remote-access software", ["anydesk", "teamviewer",
        "install this app", "download the app from", "screen sharing",
        "share your screen"]],
      [26, "Payment-detail change", ["new bank account", "changed our account",
        "pay to this number", "send money to this", "updated payment details",
        "advance fee", "processing fee", "release fee", "customs fee",
        "delivery fee", "redelivery fee"]],
      [22, "Asks you to move off-platform", ["message me on whatsapp",
        "continue on telegram", "chat on whatsapp", "move to telegram"]],
      [18, "Asks for documents / selfies", ["send your id", "photo of your id",
        "selfie with", "scan of your passport", "national id photo"]]
    ];
    asks.forEach(function (a) {
      var hits = a[2].filter(function (p) { return t.indexOf(p) !== -1; });
      if (hits.length) {
        score += a[0];
        f.push(finding("Request Auditor", a[0], a[1],
          "Triggered by “" + hits[0] + "”. Legitimate organisations do not ask for this over chat, SMS or email."));
      }
    });
    if (!f.length) f.push(finding("Request Auditor", 0, "No dangerous request",
      "It does not ask for codes, money, installs or documents."));
    return { agent: "Request Auditor", role: "Audits what the message wants you to do",
             score: clamp(score, 0, 100), findings: f };
  }

  // ---------- Coordinator ----------
  var WEIGHTS = { "Linguist": 0.20, "Link Inspector": 0.30,
                  "Identity Checker": 0.20, "Request Auditor": 0.30 };

  function verdictFor(score) {
    if (score >= 65) return { level: "Almost certainly a scam", color: "#e5484d",
      action: "Do not reply, do not click, do not pay. Block and report the sender." };
    if (score >= 40) return { level: "Highly suspicious", color: "#f76b15",
      action: "Treat as a scam until proven otherwise through an official channel you open yourself." };
    if (score >= 18) return { level: "Some warning signs", color: "#ffb224",
      action: "Slow down. Verify through the official app or a number on your card — never links in the message." };
    return { level: "No strong scam signals", color: "#30a46c",
      action: "Looks ordinary, but stay alert: this tool reads patterns, it cannot guarantee safety." };
  }

  function safeSteps(score) {
    var steps = [
      "Open the official app or type the official website yourself — never use links or numbers from the message.",
      "Never share OTPs, PINs or passwords; real staff will never ask."
    ];
    if (score >= 40) steps.push("Block the sender and report the message in the app you received it on.");
    if (score >= 65) steps.push("If you already clicked or paid, contact your bank now and change passwords from a clean device.");
    steps.push("Warn family members who may receive the same message.");
    return steps;
  }

  function analyse(message, sender) {
    var text = String(message || "");
    var agents = [linguist(text), linkInspector(text),
                  identityChecker(text, sender), requestAuditor(text)];
    var weighted = agents.reduce(function (sum, a) {
      return sum + a.score * WEIGHTS[a.agent];
    }, 0);
    // One agent screaming should not be averaged into silence, and when
    // several agents independently flag the same message, that agreement
    // is itself evidence — the coordinator adds a corroboration bonus.
    var loudest = Math.max.apply(null, agents.map(function (a) { return a.score; }));
    var flagging = agents.filter(function (a) { return a.score >= 20; }).length;
    var corroboration = Math.max(0, flagging - 1) * 7;
    var score = Math.round(clamp(
      Math.max(weighted, loudest * 0.85) + corroboration, 0, 100));
    var evidence = [];
    agents.forEach(function (a) {
      a.findings.filter(function (x) { return x.points > 0; })
        .forEach(function (x) { evidence.push(x); });
    });
    evidence.sort(function (a, b) { return b.points - a.points; });
    var v = verdictFor(score);
    return {
      score: score, verdict: v.level, color: v.color, action: v.action,
      agents: agents, evidence: evidence, steps: safeSteps(score),
      safeReply: "Thanks for the message. For safety I verify everything through the official app/website myself, so I won't use links or share codes here."
    };
  }

  var SAMPLES = [
    { name: "Bank OTP scam", sender: "bKash-Support <helpdesk8841@gmail.com>",
      text: "URGENT! Dear customer, your bKash account will be blocked within 2 hours. Verify now at http://bkash-secure-login.xyz/verify and share the OTP code we sent to confirm your identity. Do not tell anyone." },
    { name: "Delivery fee trap", sender: "+8801XXXXXXXXX",
      text: "DHL: Your parcel is held at customs. Pay the redelivery fee of 1.99 USD immediately to release it: https://dhl-track-parcel.top/pay — final warning, expires today!" },
    { name: "Prize bait", sender: "Daraz Winner Team",
      text: "Congratulations! You have won a free iPhone in our lottery. Claim your reward now, 100% guaranteed: bit.ly/claim-prize-now. Keep this secret until delivery." },
    { name: "Ordinary school notice", sender: "office@riverside-school.edu",
      text: "Hello parents, classes end at 1 PM this Friday for the science fair. Students should bring their project boards by Thursday. Details are on the school notice board. Thank you." }
  ];

  return { analyse: analyse, extractUrls: extractUrls, parseHost: parseHost,
           levenshtein: levenshtein, SAMPLES: SAMPLES, WEIGHTS: WEIGHTS };
});
