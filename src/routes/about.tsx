import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, MessageCircle, Scissors } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { PHOTOS } from "@/lib/photos";
import { SALON } from "@/lib/salon";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About | Everest Hair Salon, Jackson Heights" },
      { name: "description", content: "Everest Hair Salon is a neighborhood salon on 37th Avenue in Jackson Heights, Queens, caring for women's, men's and kids' hair." },
      { property: "og:title", content: "About Everest Hair Salon" },
      { property: "og:description", content: "A neighborhood salon on 37th Avenue in Jackson Heights, Queens." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const STEPS = [
  { icon: CalendarCheck, title: "Request a time", text: "Choose a service, day and time online, or call us. We confirm your appointment by phone." },
  { icon: MessageCircle, title: "Talk it through", text: "We start with a short consultation about your hair, your routine and the look you're after." },
  { icon: Scissors, title: "Sit back", text: "We get to work, show you how to style it at home and make sure you leave happy." },
] as const;

function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title="Your neighborhood salon on 37th Avenue.">
        {SALON.name} looks after hair for families across {SALON.neighborhood}.
      </PageHero>

      <section className="container-page grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h2 className="text-4xl font-semibold text-balance">Good hair starts with being listened to.</h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Jackson Heights is one of the most varied neighborhoods in New York, and so is the hair that walks through
            our door. Straight, wavy, curly, fine or thick, we take the time to understand it before we pick up the
            scissors.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Whether it's a quick trim before work, a child's haircut or a full color change, you get the same care and
            the same honest advice.
          </p>
        </div>
        <img
          src={PHOTOS.stations.src}
          alt={PHOTOS.stations.alt}
          className="aspect-4/3 size-full rounded-xl object-cover shadow-soft"
        />
      </section>

      <section className="bg-secondary/60">
        <div className="container-page py-16 md:py-24">
          <p className="eyebrow text-primary">Your visit</p>
          <h2 className="mt-3 text-4xl font-semibold">What to expect.</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="rounded-xl border border-border bg-card p-7">
                <div className="flex items-center justify-between">
                  <step.icon className="size-7 text-primary" aria-hidden="true" />
                  <span className="font-display text-3xl text-border">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-2xl font-semibold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page grid gap-4 py-16 sm:grid-cols-3 md:py-24">
        {[PHOTOS.chairs, PHOTOS.mensFade, PHOTOS.tools].map((photo) => (
          <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" className="aspect-4/3 size-full rounded-xl object-cover" />
        ))}
        <div className="pt-8 sm:col-span-3">
          <Button asChild size="lg" className="rounded-full px-8">
            <Link to="/book">Book an appointment</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
