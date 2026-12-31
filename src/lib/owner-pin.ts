import { supabase } from "./supabase";

declare global {
  interface Window {
    HSW_APP_TOKEN?: (token: string) => Promise<string | null>;
    HSW_APP_SIGNED?: boolean;
    HSW_APP_SIGNOUT?: () => void;
    HSW_OWNER?: boolean;
  }
}

// PIN-only owner sign-in: owner-login.js checks the PIN, this turns that proof into an owner session.
window.HSW_APP_TOKEN = async (token) => {
  try {
    const { error } = await supabase.auth.ownerSignIn(token);
    if (error) return error.message;
    window.location.hash = "#/admin/payouts";
    return null;
  } catch {
    return "No connection. Try again.";
  }
};

window.HSW_APP_SIGNOUT = () => { supabase.auth.signOut(); };
