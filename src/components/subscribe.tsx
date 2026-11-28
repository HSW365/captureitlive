import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { supabase, Profile } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { PayInstructor } from "@/components/pay-instructor";
import { MEMBERSHIP_PRICE } from "@/lib/config";

export interface Subscription { student_id: string; instructor_id: string; method: string; active: boolean; paid_until: string | null; created_at: string }
export const isCurrent = (s?: Subscription | null) => !!s && s.active && (!s.paid_until || new Date(s.paid_until) > new Date());

/** The signed-in student's standing with one instructor. */
export function useSubscription(instructorId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["subscription", instructorId, user?.id],
    enabled: !!user && !!instructorId,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const [s, p] = await Promise.all([
        supabase.from("yogo_subscriptions").select("*").eq("student_id", user!.id).eq("instructor_id", instructorId!).maybeSingle(),
        supabase.from("yogo_class_payments").select("id").eq("student_id", user!.id).eq("instructor_id", instructorId!).eq("kind", "subscription").eq("status", "reported").limit(1),
      ]);
      return { sub: s.data as Subscription | null, active: isCurrent(s.data as Subscription | null), pending: (p.data?.length ?? 0) > 0 };
    },
  });
}

export function SubscribeButton({ instructor, className }: { instructor: Profile; className?: string }) {
  const { user, refreshMembership } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data } = useSubscription(instructor.id);
  const first = instructor.full_name.split(" ")[0];
  const until = data?.sub?.paid_until;
  // Month-to-month payers can send the next $8 during the last week.
  const renewSoon = !!until && new Date(until).getTime() - Date.now() < 7 * 864e5;

  if (data?.pending) return <p className={`text-sm font-medium ${className ?? ""}`}>Waiting for {first} to confirm your payment.</p>;
  return (
    <div className={className}>
      {data?.active && (
        <p className="text-sm font-medium">Subscribed to {first}{until ? ` through ${format(new Date(until), "MMM d")}` : ""}.</p>
      )}
      {(!data?.active || renewSoon) && (
        <Button className={data?.active ? "mt-3" : ""} onClick={() => setOpen(true)}>
          {data?.active ? "Renew" : `Subscribe to ${first}`} · ${MEMBERSHIP_PRICE}/month
        </Button>
      )}
      {open && (
        <PayInstructor instructor={instructor} kind="subscription"
          onDone={() => { qc.invalidateQueries({ queryKey: ["subscription", instructor.id, user?.id] }); qc.invalidateQueries({ queryKey: ["my-subs"] }); refreshMembership(); }}
          onClose={() => setOpen(false)} />
      )}
    </div>
  );
}
