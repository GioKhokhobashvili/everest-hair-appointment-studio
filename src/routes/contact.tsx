import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { HoursList } from "@/components/hours-list";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/lib/booking.functions";
import { MAPS_EMBED, MAPS_LINK, SALON } from "@/lib/salon";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Hours | Everest Hair Salon" },
      { name: "description", content: "Find Everest Hair Salon at 74-17 37th Ave, Jackson Heights, NY 11372. Call (718) 424-5956, see opening hours or send us a message." },
      { property: "og:title", content: "Contact & Hours | Everest Hair Salon" },
      { property: "og:description", content: "Address, phone, opening hours and a message form." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const EMPTY = { name: "", email: "", phone: "", message: "", trap: "" };

function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(false);
  const send = useServerFn(sendContactMessage);
  const mutation = useMutation({
    mutationFn: (input: typeof EMPTY) => send({ data: input }),
    onSuccess: (result) => {
      if (result.ok) {
        setSent(true);
        setForm(EMPTY);
      } else {
        toast.error("We couldn't send your message. Please try again or call us.");
      }
    },
    onError: () => toast.error("Please check the form and try again."),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!mutation.isPending) mutation.mutate(form);
  }

  const set = (key: keyof typeof EMPTY) => (event: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  return (
    <>
      <PageHero eyebrow="Contact" title="Come say hello.">
        Call, stop by or send us a message below.
      </PageHero>

      <div className="container-page grid gap-12 py-16 md:grid-cols-2 md:py-24">
        <div className="space-y-8">
          <div className="flex gap-4">
            <MapPin className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-semibold">Address</h2>
              <p className="mt-1 text-muted-foreground">
                {SALON.street}
                <br />
                {SALON.cityLine}
              </p>
              <a href={MAPS_LINK} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
                Get directions
              </a>
            </div>
          </div>
          <div className="flex gap-4">
            <Phone className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-semibold">Phone</h2>
              <a href={SALON.phoneHref} className="mt-1 block text-lg font-semibold hover:text-primary">
                {SALON.phoneDisplay}
              </a>
            </div>
          </div>
          <div className="flex gap-4">
            <Clock className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
            <div className="w-full max-w-sm">
              <h2 className="text-2xl font-semibold">Hours</h2>
              <HoursList className="mt-3 text-muted-foreground" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-soft md:p-8">
          {sent ? (
            <div className="flex flex-col items-start gap-4 py-8" role="status">
              <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
              <h2 className="text-3xl font-semibold">Message sent</h2>
              <p className="text-muted-foreground">Thank you. We've received your message.</p>
              <Button variant="outline" className="rounded-full" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5">
              <h2 className="text-3xl font-semibold">Send a message</h2>
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input id="contact-name" required minLength={2} maxLength={100} value={form.name} onChange={set("name")} autoComplete="name" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input id="contact-email" type="email" required maxLength={255} value={form.email} onChange={set("email")} autoComplete="email" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-phone">Phone (optional)</Label>
                  <Input id="contact-phone" type="tel" maxLength={20} value={form.phone} onChange={set("phone")} autoComplete="tel" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea id="contact-message" required minLength={5} maxLength={2000} rows={5} value={form.message} onChange={set("message")} />
              </div>
              <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.trap} onChange={set("trap")} />
              <Button type="submit" size="lg" className="w-full rounded-full" disabled={mutation.isPending}>
                {mutation.isPending ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}
        </div>
      </div>

      <section className="border-t border-border">
        <iframe
          title="Map showing Everest Hair Salon"
          src={MAPS_EMBED}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-96 w-full border-0"
        />
      </section>
    </>
  );
}
