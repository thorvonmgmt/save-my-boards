import { createClient, Session, User } from '@supabase/supabase-js';

// Access import.meta.env statically so Vite inlines Vercel env vars at build time
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  '';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export async function signInWithGoogleSupabase(): Promise<void> {
  if (!supabase) return;
  const redirectTo = window.location.hostname.endsWith('vercel.app')
    ? 'https://savemyboards.vercel.app'
    : window.location.origin;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });
  if (error) throw error;
}

export async function signOutSupabase(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getSupabaseUser(): Promise<User | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export function subscribeSupabaseAuth(
  callback: (session: Session | null) => void
): () => void {
  if (!supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => subscription.unsubscribe();
}

export async function loadUserCloudData(userId: string): Promise<{
  profile?: Record<string, unknown>;
  checkedIds?: Record<string, boolean>;
} | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('user_boards')
    .select('profile, checked_ids')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return {
    profile: data.profile as Record<string, unknown> | undefined,
    checkedIds: data.checked_ids as Record<string, boolean> | undefined,
  };
}

export async function saveUserCloudData(
  userId: string,
  payload: {
    profile?: Record<string, unknown>;
    checkedIds?: Record<string, boolean>;
  }
): Promise<void> {
  if (!supabase) return;
  const upsertData: Record<string, unknown> = {
    user_id: userId,
    updated_at: new Date().toISOString(),
  };
  if (payload.profile !== undefined) upsertData.profile = payload.profile;
  if (payload.checkedIds !== undefined) upsertData.checked_ids = payload.checkedIds;

  await supabase.from('user_boards').upsert(upsertData, { onConflict: 'user_id' });
}

export async function submitProjectRequestCloud(payload: {
  subject: string;
  topic: string;
  contact: string;
  username?: string;
  email?: string;
}): Promise<void> {
  if (!supabase) return;
  await supabase.from('project_requests').insert({
    subject: payload.subject,
    topic: payload.topic,
    contact: payload.contact,
    username: payload.username,
    email: payload.email,
  });
}

export async function submitCommunityAppCloud(payload: {
  username: string;
  email: string;
  classLevel: string;
  stream: string;
  schoolType: string;
  goal: string;
  groupLabel: string;
}): Promise<void> {
  if (!supabase) return;
  await supabase.from('community_applications').insert({
    username: payload.username,
    email: payload.email,
    class_level: payload.classLevel,
    stream: payload.stream,
    school_type: payload.schoolType,
    goal: payload.goal,
    group_label: payload.groupLabel,
  });
}

export async function submitFeedbackCloud(payload: {
  helpful: boolean;
  note?: string;
  context: string;
  username?: string;
}): Promise<void> {
  if (!supabase) return;
  await supabase.from('feedback').insert({
    helpful: payload.helpful,
    note: payload.note || '',
    context: payload.context,
    username: payload.username || 'guest',
  });
}
