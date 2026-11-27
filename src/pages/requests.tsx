import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const KINDS = [["add", "Add something"], ["change", "Change something"], ["remove", "Take something away"]] as const;
const PAGES = ["Home page", "Community", "Instructors", "Classes", "Learn", "Academy", "Pricing", "Messages", "Dashboard", "Whole site"];

interface Request { id: string; kind: string; page: string; details: string; status: string; reply: string | null; created_at: string }

const Bot = ({ children }: { children: React.ReactNode }) => <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-card border border-border px-4 py-3 text-sm">{children}</div>;
const Me = ({ children }: { children: React.ReactNode }) => <div className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-coral-600 text-white px-4 py-3 text-sm whitespace-pre-wrap break-words">{children}</div>;
const Chip = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button type="button" onClick={onClick} className="rounded-full border border-input bg-card px-4 py-2 text-sm font-medium hover:border-coral-500 hover:text-coral-700">{children}</button>
);

function ClaimInvite() {
  const { refreshMembership, refreshProfile } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function claim(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    const { data, error } = await supabase.rpc("yogo_co_owner_claim", { p_code: code });
    setBusy(false);
    if (error || !data?.ok) return setError(error?.message ?? data?.error ?? "That code didn't work.");
    await refreshMembership();
    await refreshProfile();
  }
  return (
    <form onSubmit={claim} className="max-w-sm mx-auto px-6 py-24 space-y-4">
      <h1 className="font-display text-3xl font-medium">Activate co-owner access</h1>
      <p className="text-muted-foreground text-sm">Enter the invite code you were given. You only do this once.</p>
      <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Invite code" autoComplete="off" required />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Checking…" : "Activate"}</Button>
    </form>
  );
}

export default function Requests() {
  const { user, isOwner, coOwnerInvited } = useAuth();
  const qc = useQueryClient();
  const [kind, setKind] = useState<(typeof KINDS)[number] | null>(null);
  const [page, setPage] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const { data: history = [] } = useQuery({
    queryKey: ["change-requests"],
    enabled: isOwner,
    queryFn: async () => {
      const { data, error } = await supabase.from("yogo_change_requests").select("*").order("created_at", { ascending: true }).limit(100);
      if (error) throw error;
      return data as Request[];
    },
  });
  useEffect(() => { if (kind) end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [kind, page, history.length]);

  if (coOwnerInvited && !isOwner) return <ClaimInvite />;
  if (!isOwner) return <div className="max-w-xl mx-auto px-6 py-24 text-center text-muted-foreground">Owners only.</div>;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !kind || !page) return;
    if (details.trim().length < 3) return setError("Tell me a little more.");
    setBusy(true); setError(null);
    const { error } = await supabase.from("yogo_change_requests").insert({ user_id: user.id, kind: kind[0], page, details: details.trim() });
    setBusy(false);
    if (error) return setError(error.message);
    setKind(null); setPage(null); setDetails("");
    qc.invalidateQueries({ queryKey: ["change-requests"] });
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl font-medium">Request a change</h1>
      <p className="text-muted-foreground mt-1 text-sm">Your requests are saved here for Claude to work from. Replies are not instant.</p>
      <div className="mt-8 flex flex-col gap-3">
        {history.map((r) => (
          <div key={r.id} className="flex flex-col gap-3">
            <Me><b className="capitalize">{r.kind}</b> · {r.page}{"\n"}{r.details}</Me>
            <Bot>
              {r.reply ?? "Saved. It's in the queue."}
              <span className="block mt-1 text-xs text-muted-foreground capitalize">{r.status} · {format(new Date(r.created_at), "MMM d, h:mm a")}</span>
            </Bot>
          </div>
        ))}
        <Bot>What would you like to do?</Bot>
        {!kind && <div className="flex flex-wrap gap-2">{KINDS.map((k) => <Chip key={k[0]} onClick={() => setKind(k)}>{k[1]}</Chip>)}</div>}
        {kind && <><Me>{kind[1]}</Me><Bot>Which part of the site?</Bot></>}
        {kind && !page && <div className="flex flex-wrap gap-2">{PAGES.map((p) => <Chip key={p} onClick={() => setPage(p)}>{p}</Chip>)}</div>}
        {kind && page && (
          <>
            <Me>{page}</Me>
            <Bot>Describe it. Say what you see now and what you want instead.</Bot>
            <form onSubmit={send} className="space-y-3">
              <Textarea rows={4} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Type your request…" aria-label="Your request" />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="ghost" onClick={() => { setKind(null); setPage(null); setError(null); }}>Start over</Button>
                <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send request"}</Button>
              </div>
            </form>
          </>
        )}
        <div ref={end} />
      </div>
    </div>
  );
}
