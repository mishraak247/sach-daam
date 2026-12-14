# Sach Daam — सच दाम · the true price

**Shopping tools at one place, India-first, offline, no uploads.** The banner says
"72% OFF". Sach Daam stamps the verdict — **REAL DEAL** or **MRP THEATRE** — and
shows every rupee of the math.

## 30-second demo
Open `index.html` (or the GitHub Pages demo once enabled). Default example:
MRP ₹8,999 → sale ₹2,499, but the usual price you saw was ₹2,299.
Claimed discount looks huge; real discount vs usual price is **negative** —
the price actually rose. Stamp: **MRP THEATRE**. Copy the verdict card and share it.

## Tools (v0.1)
1. **True payable price** — capped bank offer (with minimum order), flat coupon,
   delivery, and the GST already inside the sale price, step by step.
2. **Fake-discount detector** — claimed % off MRP vs real % off the usual price
   *you* observed (e.g. 90-day price). No scraping, ever.
3. **No-cost EMI true cost** — GST on the interest the seller "cancels",
   processing fee + GST, and the full-pay discount you lose. ₹60,000 / 6 mo /
   15% / ₹199 fee = **≈₹692 extra** before any lost discount; lose a ₹3,000
   full-pay offer and it is an **EMI TRAP**.
4. **Unit-price comparer** — ₹ per 100 g/ml/piece; catches bigger-pack-worse-value.

EN / हिन्दी / मराठी UI · keyboard-complete · `aria-live` verdicts · WCAG AA
contrast tested in code · works offline after first load (service worker) ·
zero dependencies · no accounts, analytics, affiliate links, or fake coupons.

## Why this exists (evidence)
- India's CCPA notified the *Guidelines for Prevention and Regulation of Dark
  Patterns, 2023* (30 Nov 2023) naming 13 patterns incl. drip pricing and
  bait-and-switch: https://www.barandbench.com/view-point/dark-patterns-in-india-from-hidden-practices-to-regulatory-spotlight
- Fake-discount mechanics in India (inflated MRP, pre-sale hikes, capped bank
  offers): https://indianshoppingdeals.com/how-to-spot-fake-discounts-online-sale/
- No-cost EMI hidden costs (18% GST on interest, processing fee, lost discount):
  https://oriz.in/blog/tech/no-cost-emi-true-cost-india/

Existing price-history tools (Keepa, BuyHatke) track prices on specific sites
and need your browsing; coupon extensions raise privacy/affiliate questions.
Sach Daam is the opposite angle: **you enter the numbers, nothing leaves the
device, and the arithmetic is fully shown and tested.**

## Run / test
```sh
npm test          # 13 tests: known-value + seeded property + WCAG + i18n parity
python3 -m http.server   # then open http://localhost:8000
```

## Honest status & limits
v0.1, author-built and test-verified, not yet user-tested at scale. It does not
fetch live prices or coupons (by design — no ToS-violating scraping, no fake
coupons). EMI math assumes standard reducing-balance card EMI; your bank's
exact schedule may differ by small rounding/statement-date interest. Not
financial advice.

## Roadmap
Coupon/referral wallet (your own codes, source+expiry labelled) · return-window
& warranty tracker · cart splitter · size converter — see Issues.

MIT © 2026 Harsh Mishra
