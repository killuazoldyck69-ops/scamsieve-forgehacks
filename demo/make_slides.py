#!/usr/bin/env python3
"""Render captioned demo slides for ScamSieve (no face, no voice)."""
import os, textwrap
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "slides")
os.makedirs(OUT, exist_ok=True)
W, H = 1280, 720
BG, CARD, TEXT, MUTED, ACCENT = (13,17,23), (22,27,34), (230,237,243), (154,167,180), (88,166,255)
RED, ORANGE, GREEN = (229,72,77), (247,107,21), (48,164,108)

def font(size, bold=False):
    names = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
             else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
             "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold
             else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"]
    for n in names:
        if os.path.exists(n):
            return ImageFont.truetype(n, size)
    return ImageFont.load_default()

def slide(idx, title, lines, caption, accent=ACCENT, big=None):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([60, 50, W-60, H-150], radius=24, fill=CARD, outline=(42,49,60), width=2)
    y = 95
    if big:
        d.text((100, y), big, font=font(92, True), fill=accent)
        y += 125
    d.text((100, y), title, font=font(46, True), fill=TEXT)
    y += 78
    for line in lines:
        for part in textwrap.wrap(line, 62):
            d.text((100, y), part, font=font(31), fill=MUTED)
            y += 44
        y += 10
    # burned-in caption bar
    d.rectangle([0, H-105, W, H], fill=(0,0,0))
    cap = textwrap.wrap(caption, 78)
    cy = H - 88 if len(cap) == 1 else H - 98
    for part in cap[:2]:
        tw = d.textlength(part, font=font(30, True))
        d.text(((W-tw)/2, cy), part, font=font(30, True), fill=(255,255,255))
        cy += 40
    img.save(os.path.join(OUT, f"slide{idx:02d}.png"))
    return caption

captions = []
captions.append(slide(1, "ScamSieve", [
    "Four agents read the suspicious message",
    "before you act on it.",
    "",
    "ForgeHacks December 2026 · AI + Cybersecurity",
], "ScamSieve: four agents read the message before you act."))
captions.append(slide(2, "The problem", [
    "Fake bank alerts, parcel-fee traps and prize bait",
    "land in family group chats every week.",
    "",
    "The people most targeted are the least likely",
    "to spot a lookalike domain at a glance.",
], "Scam messages target the people least able to spot them."))
captions.append(slide(3, "Paste it in. Four agents inspect it.", [
    "1. The Linguist — urgency, threats, bait",
    "2. The Link Inspector — typosquats, shorteners, IP links",
    "3. The Identity Checker — who is really sending this?",
    "4. The Request Auditor — codes, gift cards, installs",
], "Four specialist agents inspect one message together."))
captions.append(slide(4, "Bank OTP scam sample", [
    "\"URGENT! Your account will be blocked within 2 hours.",
    "Verify at bkash-secure-login.xyz and share the OTP.\"",
    "",
    "Sender: a free Gmail mailbox posing as support.",
], "A real-shaped bank OTP scam, pasted in.", accent=RED, big="87 / 100"))
captions.append(slide(5, "Almost certainly a scam", [
    "Linguist 78 · Link Inspector 66",
    "Identity Checker 46 · Request Auditor 40",
    "",
    "Evidence ranked strongest-first, in plain language:",
    "asks for a one-time code, brand-stuffed domain,",
    "free mailbox posing as a bank.",
], "Every agent flagged it. Agreement is evidence too.", accent=RED))
captions.append(slide(6, "And an ordinary message", [
    "School notice about Friday's science fair:",
    "",
    "0 / 100 — no strong scam signals.",
    "No false alarm, no panic.",
], "Ordinary messages stay green. No false alarms.", accent=GREEN, big="0 / 100"))
captions.append(slide(7, "Private by design", [
    "Everything runs on your device.",
    "No server, no account, no upload — works offline.",
    "",
    "Plus: next steps and a safe reply you can copy.",
    "github.com/killuazoldyck69-ops/scamsieve-forgehacks",
], "On-device and offline. The message never leaves your browser."))

# thumbnail = first slide without caption bar emphasis
thumb = Image.open(os.path.join(OUT, "slide01.png"))
thumb.save(os.path.join(os.path.dirname(__file__), "thumbnail.png"))
print("\n".join(captions))
