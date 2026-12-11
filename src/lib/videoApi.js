import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);
export const supabase = supabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
  : null;

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
  return supabase;
}

/** Public query: works with an anonymous Supabase client; no viewer login required. */
export async function getPublicVideos({ category, search, limit = 24 } = {}) {
  let query = requireSupabase()
    .from("videos")
    .select("id,title,description,category,playback_url,poster_url,duration_seconds,published_at,creator_id,profiles!videos_creator_id_fkey(username,display_name,avatar_url)")
    .eq("status", "published")
    .eq("visibility", "public")
    .order("published_at", { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 48));

  if (category && category !== "All") query = query.eq("category", category);
  if (search?.trim()) query = query.ilike("title", `%${search.trim().replace(/[%_]/g, "")}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

/** Creator application: requires an authenticated user; approval is admin-only. */
export async function applyToBecomeCreator({ ageVerified, consentVerified }) {
  const client = requireSupabase();
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Sign in is required to apply as a creator.");
  if (!ageVerified || !consentVerified) {
    throw new Error("Age assurance and documented consent checks are required before applying.");
  }
  const { error } = await client.from("creator_profiles").upsert({
    user_id: user.id,
    status: "pending",
    age_verified: false,
    consent_verified: false
  });
  if (error) throw error;
  return { status: "pending" };
}

/** Publish metadata only after a trusted upload service returns a durable playback URL. */
export async function createVideoRecord(video) {
  const client = requireSupabase();
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Creator login required.");
  const payload = {
    creator_id: user.id,
    title: video.title,
    description: video.description ?? "",
    category: video.category ?? "Lifestyle",
    playback_url: video.playbackUrl,
    poster_url: video.posterUrl ?? null,
    visibility: video.visibility === "restricted" ? "restricted" : "public",
    status: "draft"
  };
  const { data, error } = await client.from("videos").insert(payload).select().single();
  if (error) throw error;
  return data;
}
