# TYPEFORGE-PHASE-1-DATA-FLOW.md

## 1. Purpose
This document maps how data traverses across all layers of TypeForge (Frontend, API, AI Gateway, Redis Cache, and Supabase Database), strictly enforcing the rule that **the client is untrusted**.

---

## 2. Core Data Flow Pipelines

### A. Typing & Telemetry Flow (Score & XP Verification)
1. **User Keystroke:** Captured locally via the high-performance typing engine UI.
2. **Raw Telemetry Payload:** Contains timing intervals, error metrics, and character sequences (not raw client-declared WPM).
3. **Server API Validation:** Next.js server validates payload structure using Zod schemas and executes anti-cheat verification.
4. **Supabase PostgreSQL:** Verified results are securely committed to RLS-protected database tables.

### B. AI Coach Gateway Flow (Cost & Quota Protection)
1. **User Prompt / Drill Request:** Initiated from the frontend dashboard.
2. **Next.js API Gateway:** Intercepts the call, validates user session, and checks sliding-window quotas/token buckets.
3. **AI Provider (Server-to-Server):** Sanitized request is routed securely using hidden environment API keys.
4. **Sanitized Response:** Processed drill/coach guidance is returned safely to the client.

### C. Leaderboard & Score Flow
1. **Session Completion:** Triggers secure score submission payload.
2. **Anti-Cheat Verification:** Server checks telemetry for abnormal distributions or automated scripts.
3. **Redis Sorted Set / DB:** Verified scores update the caching layer for instant global ranking access.
4. **Global Rank Update:** Broadcasted securely to authenticated users.
