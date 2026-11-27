import { supabase } from "@/lib/supabase";

export interface ConversationSummary {
  id: string;
  other: { id: string; full_name: string; avatar_url: string | null } | null;
  last_message: string | null;
  last_message_at: string | null;
  unread: boolean;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

/** Finds an existing 1:1 conversation between the signed-in member and another person, or creates one. */
export async function findOrCreateConversation(_myId: string, otherId: string): Promise<string> {
  const { data, error } = await supabase.rpc("yogo_start_conversation", { p_other: otherId });
  if (error || !data) throw error ?? new Error("Could not create conversation");
  return data as string;
}
