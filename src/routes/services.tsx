import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { PHOTOS } from "@/lib/photos";
import { SALON, SERVICE_CATEGORIES, SERVICES } from "@/lib/salon";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services & Prices | Everest Hair Salon" },
      {
        name: "description",
        content:
          "Haircuts, single-process color, highlights, balayage, blowouts, updos, keratin smoothing and conditioning treatments at Everest Hair Salon in Jackson Heights.",
      },
      { property: "og:title", content: "Services & Prices | Everest Hair Salon" },
      { property: "og:description", content: "The full menu of cuts, color, styling and treatments, with starting prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

const CATEGORY_PHOTOS = {
  Cuts: PHOTOS.mensCut,
  Color: PHOTOS.lilac,
  Styling: PHOTOS.blowout,
  Treatments: PHOTOS.hairWash,
} as const;

function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services & prices" title="A simple menu, done well.">
        Prices are starting points and depend on hair length and thickness. We'll confirm the exact price before we
        begin.
      </PageHero>

      <div className="container-page space-y-16 py-16 md:space-y-24 md:py-24">
        {SERVICE_CATEGORIES.map((category, index) => {
          const photo = CATEGORY_PHOTOS[category];
          return (
            <section key={category} className="grid items-start gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14">
              <img
                src={photo.src}
                alt={photo.alt}
                loading={index === 0 ? "eager" : "lazy"}
                className={`aspect-4/3 size-full rounded-xl object-cover shadow-soft md:aspect-4/5 ${index % 2 === 1 ? "md:order-2" : ""}`}
              />
              <div>
                <h2 className="text-4xl font-semibold">{category}</h2>
                <ul className="mt-6 divide-y divide-border border-y border-border">
                  {SERVICES.filter((s) => s.category === category).map((service) => (
                    <li key={service.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-3 py-6">
                      <div className="min-w-0">
                        <h3 className="text-xl font-semibold">{service.name}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
                        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Clock className="size-3.5" aria-hidden="true" /> About {service.minutes} min
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-2xl font-semibold text-primary">
                          <span className="mr-1 font-sans text-xs font-medium text-muted-foreground">from</span>$
                          {service.priceFrom}
                        </p>
                        <Button asChild variant="outline" size="sm" className="mt-3 rounded-full">
                          <Link to="/book" search={{ service: service.id }}>
                            Book
                          </Link>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>

      <section className="border-t border-border bg-secondary/60">
        <div className="container-page flex flex-col items-start gap-5 py-14 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-lg">
            Not sure which service you need? Call us at{" "}
            <a href={SALON.phoneHref} className="font-semibold text-primary hover:underline">
              {SALON.phoneDisplay}
            </a>{" "}
            and we'll point you in the right direction.
          </p>
          <Button asChild className="rounded-full px-7">
            <Link to="/book">Book an appointment</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
