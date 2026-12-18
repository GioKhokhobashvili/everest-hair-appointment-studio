import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";

import { HoursList } from "@/components/hours-list";
import { Button } from "@/components/ui/button";
import { PHOTOS } from "@/lib/photos";
import { MAPS_LINK, SALON, SERVICES } from "@/lib/salon";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Everest Hair Salon | Haircuts, Color & Styling in Jackson Heights" },
      {
        name: "description",
        content:
          "Everest Hair Salon at 74-17 37th Ave, Jackson Heights. Haircuts, color, blowouts and treatments for women, men and kids. Book online or call (718) 424-5956.",
      },
      { property: "og:title", content: "Everest Hair Salon | Jackson Heights, Queens" },
      {
        property: "og:description",
        content: "Haircuts, color, blowouts and treatments for the whole family. Book your appointment online.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const HIGHLIGHTS = [
  { title: "Cuts", text: "Women's, men's and kids' cuts shaped to how you actually wear your hair.", photo: PHOTOS.mensCut, id: "womens-cut" },
  { title: "Color", text: "Root touch-ups, highlights and soft hand-painted balayage.", photo: PHOTOS.vivid, id: "single-color" },
  { title: "Styling", text: "Blowouts and pinned styles for workdays, weddings and everything between.", photo: PHOTOS.updo, id: "blowout" },
  { title: "Treatments", text: "Smoothing and deep conditioning for healthier, easier hair.", photo: PHOTOS.hairWash, id: "deep-conditioning" },
] as const;

function Home() {
  const lowest = Math.min(...SERVICES.map((s) => s.priceFrom));

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <img
          src={PHOTOS.main.src}
          alt={PHOTOS.main.alt}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/75 to-ink/20" />
        <div className="container-page flex min-h-[min(78vh,46rem)] flex-col justify-center py-24">
          <p className="eyebrow text-gold">{SALON.neighborhood}</p>
          <h1 className="mt-5 max-w-3xl text-5xl leading-[1.02] font-semibold text-balance sm:text-6xl md:text-7xl">
            Hair that feels like you, at its best.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-foreground/85">
            Cuts, color and styling for women, men and kids on 37th Avenue. Pick a time online and we'll take it from
            there.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-8 text-base">
              <Link to="/book">
                Book an appointment <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full border-ink-foreground/40 bg-transparent px-8 text-base text-ink-foreground hover:bg-ink-foreground hover:text-ink"
            >
              <a href={SALON.phoneHref}>
                <Phone aria-hidden="true" /> {SALON.phoneDisplay}
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-3">
          <a href={MAPS_LINK} target="_blank" rel="noreferrer" className="flex items-start gap-3 hover:text-primary">
            <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="text-sm leading-relaxed">
              <span className="block font-semibold">{SALON.street}</span>
              {SALON.cityLine}
            </span>
          </a>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <HoursList compact className="w-full max-w-56 space-y-0.5 text-sm" />
          </div>
          <a href={SALON.phoneHref} className="flex items-start gap-3 hover:text-primary">
            <Phone className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="text-sm leading-relaxed">
              <span className="block font-semibold">{SALON.phoneDisplay}</span>
              Call to book or ask a question
            </span>
          </a>
        </div>
      </section>

      <section className="container-page py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-primary">What we do</p>
            <h2 className="mt-3 max-w-xl text-4xl font-semibold text-balance md:text-5xl">
              Everything your hair needs, under one roof.
            </h2>
          </div>
          <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            Full menu &amp; prices <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => (
            <Link
              key={item.title}
              to="/book"
              search={{ service: item.id }}
              className="group overflow-hidden rounded-xl border border-border bg-card shadow-soft"
            >
              <div className="aspect-4/5 overflow-hidden">
                <img
                  src={item.photo.src}
                  alt={item.photo.alt}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="text-2xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">Services start at ${lowest}.</p>
      </section>

      <section className="bg-secondary/60">
        <div className="container-page grid items-center gap-12 py-20 md:grid-cols-2 md:py-28">
          <div className="grid grid-cols-5 gap-4">
            <img
              src={PHOTOS.blowDry.src}
              alt={PHOTOS.blowDry.alt}
              loading="lazy"
              className="col-span-3 aspect-3/4 size-full rounded-xl object-cover shadow-soft"
            />
            <img
              src={PHOTOS.shampoo.src}
              alt={PHOTOS.shampoo.alt}
              loading="lazy"
              className="col-span-2 mt-10 aspect-3/4 size-full rounded-xl object-cover shadow-soft"
            />
          </div>
          <div>
            <p className="eyebrow text-primary">The salon</p>
            <h2 className="mt-3 text-4xl font-semibold text-balance md:text-5xl">
              A neighborhood chair you'll want to come back to.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              We listen first. Every visit starts with a short conversation about your hair, your routine and what you
              want to walk out with, so the result still works when you style it yourself.
            </p>
            <ul className="mt-8 space-y-3 text-base">
              <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />Women, men and kids are all welcome.</li>
              <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />Honest advice on what suits your hair type.</li>
              <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />A short walk from the 74 St–Broadway subway station.</li>
            </ul>
            <Button asChild variant="outline" className="mt-9 rounded-full px-6">
              <Link to="/about">More about us</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-primary">Gallery</p>
            <h2 className="mt-3 text-4xl font-semibold md:text-5xl">A look inside.</h2>
          </div>
          <Link to="/gallery" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            See all photos <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[PHOTOS.stations, PHOTOS.lilac, PHOTOS.mirrors, PHOTOS.blowout].map((photo) => (
            <img
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              className="aspect-square size-full rounded-xl object-cover"
            />
          ))}
        </div>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="container-page flex flex-col items-start gap-8 py-20 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="max-w-xl text-4xl font-semibold text-balance md:text-5xl">Ready for a fresh look?</h2>
            <p className="mt-4 max-w-lg text-lg text-ink-muted">
              Choose a service and a time that suits you. It takes about a minute.
            </p>
          </div>
          <Button asChild size="lg" className="h-12 shrink-0 rounded-full px-8 text-base">
            <Link to="/book">
              Book online <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
