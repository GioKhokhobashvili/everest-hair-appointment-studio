import { Link } from "@tanstack/react-router";

import { HoursList } from "@/components/hours-list";
import { LogoMark } from "@/components/logo";
import { useSessionUser } from "@/hooks/use-session";
import { MAPS_LINK, SALON } from "@/lib/salon";

export function SiteFooter() {
  const user = useSessionUser();

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark className="size-10 rounded-xl ring-1 ring-ink-foreground/20" />
            <p className="font-display text-2xl font-semibold">{SALON.name}</p>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
            Cuts, color and styling for the whole family in the heart of {SALON.neighborhood}.
          </p>
        </div>
        <div>
          <p className="eyebrow text-gold">Visit</p>
          <a href={MAPS_LINK} target="_blank" rel="noreferrer" className="mt-4 block text-sm leading-relaxed hover:text-gold">
            {SALON.street}
            <br />
            {SALON.cityLine}
          </a>
          <a href={SALON.phoneHref} className="mt-3 block text-sm font-semibold hover:text-gold">
            {SALON.phoneDisplay}
          </a>
        </div>
        <div>
          <p className="eyebrow text-gold">Hours</p>
          <HoursList className="mt-4 text-sm text-ink-muted" compact />
        </div>
        <div>
          <p className="eyebrow text-gold">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/services" className="hover:text-gold">Services &amp; prices</Link></li>
            <li><Link to="/gallery" className="hover:text-gold">Gallery</Link></li>
            <li><Link to="/about" className="hover:text-gold">About</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
            <li><Link to="/book" className="hover:text-gold">Book an appointment</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-foreground/15">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-ink-muted">
          <p>© {SALON.name}. All rights reserved.</p>
          {user ? (
            <Link to="/admin" className="hover:text-gold">Bookings dashboard</Link>
          ) : (
            <Link to="/auth" className="hover:text-gold">Staff sign in</Link>
          )}
        </div>
      </div>
    </footer>
  );
}
