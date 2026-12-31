import "./hswdb.js";

// Accounts and data live on the free HSW365 helper. hswdb.js speaks the same query style the pages already use.
export interface User { id: string; email: string; created_at?: string }
export interface Session { access_token: string; user: User }
/* eslint-disable @typescript-eslint/no-explicit-any */
type Res = { data: any; error: { message: string } | null; count?: number | null };
type AuthRes = { data: { user?: User; session?: Session }; error: { message: string } | null };
interface Query extends PromiseLike<Res> {
  select(c?: string, o?: { count?: string; head?: boolean }): Query;
  insert(v: unknown): Query; update(v: unknown): Query; delete(): Query;
  eq(c: string, v: unknown): Query; neq(c: string, v: unknown): Query; gte(c: string, v: unknown): Query; in(c: string, v: unknown[]): Query;
  order(c: string, o?: { ascending: boolean }): Query; limit(n: number): Query; single(): Query; maybeSingle(): Query;
}
interface Client {
  from(table: string): Query;
  rpc(fn: string, args?: Record<string, unknown>): Promise<Res>;
  auth: {
    getSession(): Promise<{ data: { session: Session | null } }>;
    signUp(b: { email: string; password: string; meta: Record<string, unknown> }): Promise<AuthRes>;
    signInWithPassword(b: { email: string; password: string }): Promise<AuthRes>;
    ownerSignIn(token: string): Promise<AuthRes>;
    signOut(): Promise<{ error: null }>;
  };
}

const db: Client = (window as any).HSWDB("https://hsw365-chat.onrender.com/capture", "cil_session");
const listeners = new Set<(s: Session | null) => void>();
const tell = (s: Session | null) => listeners.forEach((f) => f(s));
const entered = async (p: Promise<AuthRes>) => { const r = await p; if (!r.error) tell(r.data.session ?? null); return r; };

export const supabase = {
  from: db.from,
  rpc: db.rpc,
  auth: {
    getSession: db.auth.getSession,
    signUp: (b: Parameters<Client["auth"]["signUp"]>[0]) => entered(db.auth.signUp(b)),
    signInWithPassword: (b: { email: string; password: string }) => entered(db.auth.signInWithPassword(b)),
    ownerSignIn: (token: string) => entered(db.auth.ownerSignIn(token)),
    signOut: async () => { await db.auth.signOut(); tell(null); },
    onChange: (f: (s: Session | null) => void) => { listeners.add(f); return () => { listeners.delete(f); }; },
  },
};

export interface Profile {
  id: string;
  role: "instructor" | "student";
  full_name: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  specialties: string[] | null;
  experience_level: string | null;
  website: string | null;
  instagram: string | null;
  energy_points: number;
  created_at: string;
  updated_at: string;
  member_until?: string | null;
  subscription_status?: string | null;
  instructor_until?: string | null;
  pay_cashapp?: string | null;
  pay_zelle?: string | null;
  pay_stripe_sub?: string | null;
  pay_stripe?: string | null;
  pay_venmo?: string | null;
  pay_paypal?: string | null;
}

export interface Post {
  id: string;
  author_id: string;
  content: string;
  image_url: string | null;
  energy_tag: string | null;
  created_at: string;
  author?: Profile;
  like_count?: number;
  comment_count?: number;
  liked_by_me?: boolean;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author?: Profile;
}

export interface YogaClass {
  id: string;
  instructor_id: string;
  title: string;
  description: string;
  style: string | null;
  level: "all-levels" | "beginner" | "intermediate" | "advanced";
  session_type: "in-person" | "virtual";
  location: string | null;
  meeting_link: string | null;
  start_time: string;
  duration_minutes: number;
  capacity: number;
  price_cents: number;
  created_at: string;
  instructor?: Profile;
  rsvp_count?: number;
  rsvped_by_me?: boolean;
}

export const ENERGY_TAGS = ["Grounding", "Uplifting", "Restorative", "Challenging", "Joyful"] as const;
export const YOGA_STYLES = ["Vinyasa", "Hatha", "Yin", "Ashtanga", "Restorative", "Power", "Kundalini", "Prenatal"] as const;
