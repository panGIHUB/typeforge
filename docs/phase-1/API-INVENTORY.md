# TYPEFORGE-PHASE-1-API-INVENTORY.md

## 1. Purpose
This inventory lists all critical backend API endpoints for TypeForge, mapping their authentication, authorization, rate-limiting strategies, and abuse potentials.

---

## 2. Endpoint Security Mapping Table

| Endpoint Path | Method | Auth Required | Rate Limit Strategy | Zod Validation | Abuse Potential & Mitigation |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `/api/score` | POST | Yes | Strict Sliding Window | Yes | 🔴 **High** (Score Spoofing) $\rightarrow$ Mitigated via server-side telemetry validation. |
| `/api/leaderboard` | GET | Optional | Relaxed IP / Global | Yes | 🟡 **Medium** (Scraping) $\rightarrow$ Mitigated via edge caching and read rate limits. |
| `/api/ai/*` | POST | Yes | Strict Quota / Token Bucket | Yes | 🔴 **High** (Cost Exhaustion) $\rightarrow$ Mitigated via server-side user quotas and proxy routing. |
| `/api/challenge` | POST | Yes | Standard User Bucket | Yes | 🟠 **Medium** (Spam) $\rightarrow$ Mitigated via unique challenge tokens and user rate limits. |
| `/api/auth/*` | POST | No | Extreme Strict (IP + ASN + Email) | Yes | 🔴 **Critical** (Brute Force) $\rightarrow$ Mitigated via Cloudflare Turnstile and multi-dimensional throttling. |
