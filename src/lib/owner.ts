import { useEffect, useState } from "react";
import { supabase, supabaseUrl, supabaseAnonKey } from "./supabase";

// Owner PIN login (owner-login.js, loaded from index.html). After the owner-pin service accepts the PIN it sets
// window.HSW_OWNER / HSW_OWNER_TOKEN and fires "hsw-owner". The flag only changes what the owner sees; anything the
// database checks runs on the owner's own account, which owner-session signs in with the verified token.
declare global {
  interface Window {
    HSW_OWNER?: boolean;
    HSW_OWNER_TOKEN?: string | null;
    HSW_VIP?: { owner: boolean; tier: string; unlimited: boolean } | null;
    HSW_OWNER_READY?: Promise<boolean>;
    hswOwner?: { open: () => void; signOut: () => void; isOwner: () => boolean; token: () => string | null };
  }
}

export interface OwnerPin {
  owner: boolean;
  token: string | null;
}

const read = (): OwnerPin => ({ owner: !!window.HSW_OWNER, token: window.HSW_OWNER ? window.HSW_OWNER_TOKEN ?? null : null });

export function useOwnerPin(): OwnerPin {
  const [state, setState] = useState<OwnerPin>(read);
  useEffect(() => {
    const sync = () => setState(read());
    window.addEventListener("hsw-owner", sync);
    window.HSW_OWNER_READY?.then(sync);
    sync();
    return () => window.removeEventListener("hsw-owner", sync);
  }, []);
  return state;
}

/** Trade a verified owner PIN token for a session on the owner's own account. False if unavailable. */
export async function ownerSessionSignIn(token: string): Promise<boolean> {
  try {
    const r = await fetch(`${supabaseUrl}/functions/v1/owner-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: supabaseAnonKey, "X-HSW-Owner": token },
      body: "{}",
    });
    if (!r.ok) return false;
    const j = (await r.json().catch(() => ({}))) as { token_hash?: string };
    if (!j.token_hash) return false;
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: j.token_hash, type: "magiclink" });
    return !error && !!data.session;
  } catch {
    return false;
  }
}
