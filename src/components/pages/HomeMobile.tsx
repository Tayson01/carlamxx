import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Images, Star } from "lucide-react";
import { COPY } from "@/lib/content";
import { PATHS, type Lang } from "@/lib/i18n";
import { BOOKING_REVIEW } from "@/lib/site";
import { AvailabilityLink } from "@/components/haus/ui";

/** Booking dock that tucks away while scrolling down and returns on pause or scroll up. */
export function SmartDock({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY, timer = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 6 && y > 400) setHidden(true); else if (y < last - 6) setHidden(false);
      last = y;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setHidden(false), 650);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.clearTimeout(timer); };
  }, []);
  return (
    <nav aria-label={c.booking.label} data-hidden={hidden ? "true" : "false"} className="mobile-booking-dock smart-dock fixed z-40 lg:hidden">
      <Link to={PATHS.gallery[lang]} className="dock-icon" aria-label={c.nav.gallery} title={c.nav.gallery}><Images aria-hidden strokeWidth={1.5} /><span className="dock-gallery-line" aria-hidden /></Link>
      <AvailabilityLink lang={lang} className="dock-availability">
        <span className="dock-copy"><span className="dock-label">{c.cta.availability}</span><span className="dock-meta"><span>Booking.com</span><span className="dock-meta-divider" aria-hidden /><span className="dock-score" aria-label={`${BOOKING_REVIEW.score} / 10 Booking.com`}><Star aria-hidden />{new Intl.NumberFormat(lang, { minimumFractionDigits: 1 }).format(BOOKING_REVIEW.score)}<span className="dock-score-total">/ 10</span></span></span></span>
        <span className="dock-arrow" aria-hidden><ArrowRight /></span>
      </AvailabilityLink>
    </nav>
  );
}
