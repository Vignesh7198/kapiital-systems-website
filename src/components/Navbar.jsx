import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import Logo from "./Logo";

const LINKS = [
  { href: "#suite", label: "Suite" },
  { href: "#products", label: "Products" },
  { href: "#smile", label: "SMILE-MaaS" },
  { href: "#about", label: "About" },
];

export default function Navbar({ onRequestDemo }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 20;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const nodes = LINKS.map((link) => document.querySelector(link.href)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0.1, 0.25, 0.5] }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function go(event, href) {
    event.preventDefault();
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`px-4 transition-all duration-300 sm:px-6 ${scrolled || open ? "pt-3" : "pt-4"}`}>
        <nav
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-3 py-2 pl-4 transition-all duration-300 sm:px-4 ${
            scrolled || open
              ? "border-[rgba(0,229,255,0.28)] bg-[rgba(7,13,25,0.82)] shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl"
              : "border-white/10 bg-[rgba(7,13,25,0.4)] backdrop-blur-md"
          }`}
          aria-label="Primary"
        >
          <a href="#top" onClick={(event) => go(event, "#top")} className="rounded-full">
            <Logo />
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => go(event, link.href)}
                  className={`rounded-full px-3.5 py-2 text-sm transition-colors ${
                    isActive ? "text-white" : "text-slate-300 hover:text-white"
                  }`}
                  aria-current={isActive ? "true" : undefined}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRequestDemo}
              className="group relative hidden items-center gap-2 overflow-hidden rounded-full px-4 py-2 text-sm font-semibold text-[#041018] shadow-[0_0_24px_rgba(0,229,255,0.35)] sm:inline-flex"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-[#00E5FF] via-[#9af6ff] to-[#D4AF37]" />
              <span className="absolute inset-0 bg-gradient-to-r from-[#D4AF37] via-[#00E5FF] to-[#2563EB] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="relative">Talk to us</span>
              <ArrowRight className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      {open ? (
        <div id="mobile-nav" className="px-4 pt-2 lg:hidden">
          <div className="glass-panel rounded-3xl p-3">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => go(event, link.href)}
                className="block rounded-2xl px-4 py-3 text-base text-slate-100 hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onRequestDemo();
              }}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#D4AF37] px-4 py-3 text-sm font-semibold text-[#041018]"
            >
              Talk to us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
