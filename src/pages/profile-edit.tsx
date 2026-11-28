import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { supabase, YOGA_STYLES } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ProfileEdit() {
  const { profile, refreshProfile } = useAuth();
  const [, setLocation] = useLocation();
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? "",
    headline: profile?.headline ?? "",
    bio: profile?.bio ?? "",
    location: profile?.location ?? "",
    website: profile?.website ?? "",
    instagram: profile?.instagram ?? "",
    specialties: (profile?.specialties ?? []).join(", "),
    pay_cashapp: profile?.pay_cashapp ?? "",
    pay_venmo: profile?.pay_venmo ?? "",
    pay_paypal: profile?.pay_paypal ?? "",
    pay_zelle: profile?.pay_zelle ?? "",
    pay_stripe: profile?.pay_stripe ?? "",
    pay_stripe_sub: profile?.pay_stripe_sub ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setError(null);
    const stripeSub = form.pay_stripe_sub.trim().split("?")[0];
    if (stripeSub && !/^https:\/\/(buy|donate)\.stripe\.com\/[A-Za-z0-9_]+$/.test(stripeSub)) return setError("Paste your $8 monthly Stripe link. It starts with https://buy.stripe.com/");
    const stripe = form.pay_stripe.trim().split("?")[0];
    if (stripe && !/^https:\/\/(buy|donate)\.stripe\.com\/[A-Za-z0-9_]+$/.test(stripe)) return setError("Paste your Stripe payment link. It starts with https://buy.stripe.com/ or https://donate.stripe.com/");
    setSaving(true);
    const { error } = await supabase.from("yogo_profiles").update({
      full_name: form.full_name,
      headline: form.headline,
      bio: form.bio,
      location: form.location,
      website: form.website,
      instagram: form.instagram,
      specialties: form.specialties.split(",").map((s) => s.trim()).filter(Boolean),
      pay_cashapp: form.pay_cashapp.trim().replace(/^\$/, "") || null,
      pay_venmo: form.pay_venmo.trim().replace(/^@/, "") || null,
      pay_paypal: form.pay_paypal.trim().replace(/^(https?:\/\/)?(www\.)?paypal\.me\//i, "") || null,
      pay_zelle: form.pay_zelle.trim() || null,
      pay_stripe: stripe || null,
      pay_stripe_sub: stripeSub || null,
      updated_at: new Date().toISOString(),
    }).eq("id", profile.id);
    if (error) { setSaving(false); return setError(error.message); }
    await refreshProfile();
    setSaving(false);
    setLocation("/dashboard");
  }

  if (!profile) return null;

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <h1 className="font-display text-3xl font-medium mb-8">Edit profile</h1>
      <form onSubmit={onSubmit} className="space-y-5">
        <div><Label>Full name</Label><Input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
        <div><Label>Headline</Label><Input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} /></div>
        <div><Label>Bio</Label><Textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
        <div><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
        {profile.role === "instructor" && (
          <div>
            <Label>Specialties (comma-separated)</Label>
            <Input value={form.specialties} onChange={(e) => setForm({ ...form, specialties: e.target.value })} placeholder={YOGA_STYLES.slice(0, 3).join(", ")} />
          </div>
        )}
        {profile.role === "instructor" && (
          <div className="rounded-2xl border border-border p-5 space-y-4">
            <div>
              <p className="font-display text-lg font-medium">How students pay you</p>
              <p className="text-xs text-muted-foreground mt-1">Subscriptions, class fees and tips go straight to you. Add at least one.</p>
            </div>
            <div>
              <Label>$8 monthly subscription link (Stripe)</Label>
              <Input value={form.pay_stripe_sub} onChange={(e) => setForm({ ...form, pay_stripe_sub: e.target.value })} placeholder="https://buy.stripe.com/..." inputMode="url" autoCapitalize="none" />
              <p className="text-xs text-muted-foreground mt-1">In your Stripe account, create a Payment Link for a recurring $8 per month price. Cards then renew on their own.</p>
            </div>
            <div>
              <Label>Stripe payment link for classes and tips</Label>
              <Input value={form.pay_stripe} onChange={(e) => setForm({ ...form, pay_stripe: e.target.value })} placeholder="https://buy.stripe.com/..." inputMode="url" autoCapitalize="none" />
              <p className="text-xs text-muted-foreground mt-1">In your own Stripe account, create a Payment Link where customers choose the amount, then paste it here. Your bank details stay with Stripe, and only Stripe's processing fee comes out.</p>
            </div>
            <div><Label>Cash App $cashtag</Label><Input value={form.pay_cashapp} onChange={(e) => setForm({ ...form, pay_cashapp: e.target.value })} placeholder="$yourtag" /></div>
            <div><Label>Venmo username</Label><Input value={form.pay_venmo} onChange={(e) => setForm({ ...form, pay_venmo: e.target.value })} placeholder="@yourname" /></div>
            <div><Label>PayPal.me username</Label><Input value={form.pay_paypal} onChange={(e) => setForm({ ...form, pay_paypal: e.target.value })} placeholder="yourname" /></div>
            <div><Label>Zelle phone or email</Label><Input value={form.pay_zelle} onChange={(e) => setForm({ ...form, pay_zelle: e.target.value })} placeholder="555-555-5555" /></div>
          </div>
        )}
        <div><Label>Website</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
        <div><Label>Instagram</Label><Input value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} placeholder="@handle" /></div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </form>
    </div>
  );
}
