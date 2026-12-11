# VELVET HUB — public video MVP

## Product access rule
- Anonymous visitors can browse the creator directory and watch **published public** videos without creating an account.
- Authentication is for creator applications, creator profile management, uploads, and restricted/member features.
- Public videos are free. A creator can mark a video restricted; access requires an active entitlement.
- Do not publish adult content until the platform's age assurance, identity/age checks, documented consent and moderation/takedown workflows are operational.

## Backend foundation
The Supabase migration at `supabase/migrations/0001_public_video_platform.sql` creates profiles, creator applications/approval state, videos, memberships, indexes, RLS policies and an auth signup profile trigger.

### Configure Supabase
1. Create a Supabase project.
2. Run the migration in the SQL Editor.
3. Set Vite environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Use only the anon/publishable key in the browser. Never expose the service-role key.
5. Creator publishing requires admin approval and server-verified age/consent checks.

### Video hosting
Use Cloudflare R2 (or a managed video service) for media objects. Keep buckets private and issue short-lived upload/playback authorization from a server-side Worker. Do not store raw video files in Supabase database rows or make an unrestricted bucket public. The app still needs that signed-URL Worker integration and upload/player UI before launch.

### Launch blockers
- Implement Supabase client wiring and authenticated creator dashboard.
- Implement creator application review/admin approval.
- Implement R2 signed upload and delivery endpoints with creator authorization.
- Implement public feed/player and restricted entitlement checks.
- Configure moderation/reporting, consent and age verification, copyright takedowns, privacy/terms, and test on mobile.
- Configure verified ad network placements; current ad blocks are placeholders.
