import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";
import { MEMBERSHIP_PRICE, INSTRUCTOR_PRICE, INSTRUCTOR_MIN_CLASS } from "@/lib/config";
import { InstructorPayPanel } from "@/components/instructor-plan";

const features = [
  "That instructor's classes, live in the app",
  "The community feed: post and comment",
  "Direct messages",
  "Pay your instructor by card, Cash App, Zelle, Venmo or PayPal, whichever they accept",
  "Another instructor is another subscription",
];

const instructorFeatures = [
  `Host classes of ${INSTRUCTOR_MIN_CLASS} students or more, virtual or in person`,
  "Keep your $8 monthly subscribers, minus only processing fees",
  "Set your own price for every class",
  "Students pay you directly by Cash App, Venmo, PayPal or Zelle",
  "Keep 100% of class fees and tips, no commission",
  "Earn from live gifts during every session, 70% to you",
  "Your own invite link to bring your students in",
  "Earnings dashboard: confirm payments, seats book automatically",
  "Full member access included",
];

export default function Pricing() {

  return (
    <div className="max-w-5xl mx-auto px-6 py-16 md:py-24 text-center">
      <span className="inline-block text-xs font-mono tracking-widest uppercase text-coral-600 bg-coral-50 px-3 py-1 rounded-full mb-6">
        Pricing
      </span>
      <h1 className="font-display text-4xl md:text-5xl font-medium text-foreground mb-4">
        Practice for ${MEMBERSHIP_PRICE}. Teach for ${INSTRUCTOR_PRICE}.
      </h1>
      <p className="text-muted-foreground text-lg mb-12 max-w-xl mx-auto">
        Students subscribe to an instructor for ${MEMBERSHIP_PRICE} a month. Instructors host their classes,
        get paid directly by their students and keep every tip.
      </p>

      <div className="grid md:grid-cols-2 gap-6 items-start">
      <Card className="p-10 text-left">
        <h2 className="font-display text-2xl font-medium mb-1">Student</h2>
        <p className="text-sm text-muted-foreground mb-6">Per instructor you subscribe to</p>
        <div className="mb-8">
          <span className="font-display text-5xl font-medium">${MEMBERSHIP_PRICE}</span>
          <span className="text-muted-foreground text-base">/mo</span>
        </div>

        <Link href="/instructors"><Button size="lg" className="w-full mb-8">Choose your instructor</Button></Link>

        <ul className="space-y-3">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm">
              <Check className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
              <span className="text-foreground/90">{f}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card id="instructor" className="gradient-border p-10 text-left shadow-lifted">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display text-2xl font-medium">Instructor</h2>
          <span className="text-xs font-mono uppercase tracking-widest text-coral-600 bg-coral-50 px-3 py-1 rounded-full">Get paid</span>
        </div>
        <p className="text-sm text-muted-foreground mb-6">Host classes of {INSTRUCTOR_MIN_CLASS}+ and get paid</p>
        <div className="mb-8">
          <span className="font-display text-5xl font-medium">${INSTRUCTOR_PRICE}</span>
          <span className="text-muted-foreground text-base">/mo</span>
        </div>
        <div className="mb-8"><InstructorPayPanel /></div>
        <ul className="space-y-3">
          {instructorFeatures.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm">
              <Check className="w-4 h-4 text-coral-600 mt-0.5 shrink-0" />
              <span className="text-foreground/90">{f}</span>
            </li>
          ))}
        </ul>
      </Card>
      </div>

      <p className="text-sm text-muted-foreground mt-10">
        Both plans renew monthly. Subscriptions, class fees and tips go straight from students to instructors.
        CaptureItLive takes no cut of them.
      </p>
    </div>
  );
}
