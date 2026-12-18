import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { GALLERY } from "@/lib/photos";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Everest Hair Salon" },
      { name: "description", content: "Photos of cuts, color, styling and the salon floor at Everest Hair Salon in Jackson Heights, Queens." },
      { property: "og:title", content: "Gallery | Everest Hair Salon" },
      { property: "og:description", content: "Cuts, color, styling and a look inside the salon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  return (
    <>
      <PageHero eyebrow="Gallery" title="Cuts, color and the room they happen in." />
      <div className="container-page py-14 md:py-20">
        <div className="columns-2 gap-4 md:columns-3 lg:gap-6">
          {GALLERY.map((photo, index) => (
            <figure key={photo.src} className="mb-4 break-inside-avoid overflow-hidden rounded-xl lg:mb-6">
              <img
                src={photo.src}
                alt={photo.alt}
                loading={index < 3 ? "eager" : "lazy"}
                className="w-full object-cover"
              />
            </figure>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Button asChild size="lg" className="rounded-full px-8">
            <Link to="/book">Book your appointment</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
