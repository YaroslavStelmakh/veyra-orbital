import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/shared/ui/brand";
import { reservationHref } from "@/shared/config/routes";

const NAVIGATION = [
  { href: "#journey", label: "The journey" },
  { href: "#station", label: "The station" },
  { href: "#missions", label: "Missions" },
] as const;

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner shell">
        <Brand />
        <nav className="site-nav" aria-label="Main navigation">
          {NAVIGATION.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <Link className="button button-outline header-cta" href={reservationHref()} prefetch={false}>
          Reserve a seat <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <nav className="mobile-nav shell" aria-label="Main navigation">
        {NAVIGATION.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
      </nav>
    </header>
  );
}
