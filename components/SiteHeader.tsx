"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import CartIndicator from "./CartIndicator";

const links = [
  { href: "/portofoliu", text: "Portofoliu" },
  { href: "/magazin", text: "Magazin" },
  { href: "/despre-noi", text: "Despre atelier" },
  { href: "/contact", text: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname === "/home";
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header className="site-header" data-home={isHome} onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <div className="container site-header-inner">
        <Link className="wordmark" href="/" onClick={() => setOpen(false)} aria-label="TD Creative Joinery, acasă">
          <img className="wordmark-logo" src="/brand/td-creative-joinery.svg" alt="" width="433" height="164" />
        </Link>
        <button type="button" ref={menuButton} className="menu-toggle" onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls="site-navigation">{open ? "Închide" : "Meniu"}</button>
        <nav id="site-navigation" className="site-navigation" data-open={open} aria-label="Navigare principală">
          {links.map(({ href, text }) => (
            <Link key={href} href={href} prefetch={false} onClick={() => setOpen(false)}
              aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}>{text}</Link>
          ))}
          <Link className="nav-quote" href="/solicita-oferta" onClick={() => setOpen(false)}>Discută proiectul <span aria-hidden="true">↗</span></Link>
        </nav>
        <div className="header-actions">
          <Link className="cart-link" href="/cos" onClick={() => setOpen(false)}>Coș <CartIndicator /></Link>
          <Link className="btn dark header-quote" href="/solicita-oferta">Cere o ofertă <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </header>
  );
}
