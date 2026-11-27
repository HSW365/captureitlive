import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

// Live video runs on VDO.Ninja (free, browser-based). Meshcast relays one upload to the whole class.
const BASE = "https://vdo.ninja/";
const hostUrl = (key: string) => `${BASE}?push=${key}&webcam&meshcast&autostart&label=Instructor`;
const viewUrl = (key: string) => `${BASE}?view=${key}&cleanoutput&autoplay`;

interface Room { live: boolean; allowed?: boolean; key: string | null }

export function LiveRoom({ classId, host, booked }: { classId: string; host: boolean; booked: boolean }) {
  const qc = useQueryClient();
  const [hostKey, setHostKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const queryKey = ["live", classId, booked];
  const { data: room } = useQuery({
    queryKey,
    refetchInterval: 8000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("yogo_live_join", { p_class: classId });
      if (error) throw error;
      return data as Room;
    },
  });

  async function set(live: boolean) {
    setBusy(true); setError(null);
    const { data, error } = await supabase.rpc("yogo_live_set", { p_class: classId, p_live: live });
    setBusy(false);
    if (error) return setError(error.message);
    setHostKey(live ? (data as Room).key : null);
    qc.invalidateQueries({ queryKey: ["live", classId] });
    qc.invalidateQueries({ queryKey: ["classes"] });
  }

  const frame = (src: string, title: string) => (
    <iframe src={src} title={title} allow="camera; microphone; autoplay; fullscreen; display-capture" allowFullScreen
      className="w-full aspect-[3/4] sm:aspect-video rounded-2xl bg-black border-0" />
  );

  return (
    <section className="mt-8 rounded-3xl bg-moss-900 text-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-medium">{room?.live ? "● Live now" : "Live class"}</h2>
        {host && (hostKey
          ? <Button size="sm" disabled={busy} onClick={() => set(false)}>End live</Button>
          : <Button size="sm" disabled={busy} onClick={() => set(true)}>{room?.live ? "Reopen my camera" : "Go live"}</Button>)}
      </div>
      {error && <p className="mt-3 text-sm text-coral-300">{error}</p>}
      {host && hostKey && <div className="mt-4">{frame(hostUrl(hostKey), "Your live camera")}<p className="mt-3 text-sm text-white/70">Allow camera and microphone. Keep this page open, and tap End live when class is over.</p></div>}
      {host && !hostKey && <p className="mt-2 text-sm text-white/70">Tap Go live to teach from your phone or computer.</p>}
      {!host && room?.live && room.key && <div className="mt-4">{frame(viewUrl(room.key), "Live class")}</div>}
      {!host && room?.live && !room.key && <p className="mt-2 text-sm text-white/70">Class is live. Book this class to watch.</p>}
      {!host && room && !room.live && <p className="mt-2 text-sm text-white/70">{room.allowed ? "The video appears here as soon as your instructor goes live." : "Book this class to watch it live here."}</p>}
    </section>
  );
}
