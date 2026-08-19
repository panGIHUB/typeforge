# Data Flow Map
- Telemetry: Engine -> API Validation -> Supabase (RLS).
- AI Gateway: Next.js -> Quota Check -> AI Provider -> Client.
- Leaderboard: Session -> Anti-Cheat -> Redis -> DB.
