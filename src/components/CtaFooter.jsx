import { ArrowRight } from "lucide-react";
import Logo from "./Logo";

const FOOTER = [
  {
    title: "Lending Suite",
    links: [
      { label: "SquareNow", href: "https://squarenow.co.in/", external: true },
      { label: "PaisaNow", href: "https://paisanow.live/", external: true },
      { label: "GetItNow", href: "https://getitnow.digital/", external: true },
      { label: "All modules", href: "#modules" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "SMILE-MaaS", href: "#smile" },
      { label: "BC network", href: "#about" },
      { label: "Lending", href: "#about" },
      { label: "Consulting", href: "#about" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Advantage", href: "#advantage" },
      { label: "Talk to us", href: "#book-demo" },
    ],
  },
];

const MAIL = [
  ["Sales", "sales@kapiital.com"],
  ["Partners", "partners@kapiital.com"],
  ["Press", "press@kapiital.com"],
  ["Careers", "careers@kapiital.com"],
];

export default function CtaFooter({ onRequestDemo }) {
  return (
    <footer className="px-5 pb-8 pt-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <section
          id="book-demo"
          className="relative overflow-hidden rounded-[2rem] border border-[rgba(0,229,255,0.28)] bg-[rgba(15,23,42,0.72)] px-6 py-14 text-center shadow-[0_0_80px_rgba(37,99,235,0.18)] backdrop-blur-xl sm:px-12"
        >
          <div className="pointer-events-none absolute -left-16 top-0 h-48 w-48 rounded-full bg-[#2563EB]/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-10 bottom-0 h-40 w-40 rounded-full bg-[#D4AF37]/15 blur-3xl" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#00E5FF]">Contact</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Wire your institution into one thinking system.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            Talk to the team building the operating system for institutional lending in India. We respond within one
            business day.
          </p>
          <button
            type="button"
            onClick={onRequestDemo}
            className="group relative mt-8 inline-flex items-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold text-[#041018] shadow-[0_0_32px_rgba(0,229,255,0.35)]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-[#00E5FF] via-[#c8fcff] to-[#D4AF37]" />
            <span className="absolute inset-0 bg-gradient-to-r from-[#2563EB] to-[#D4AF37] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span className="relative">Talk to us</span>
            <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </section>

        <div className="mt-14 grid gap-10 border-t border-white/10 pt-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              Transforming institutional lending through technology, intelligence and operations.
            </p>
            <ul className="mt-5 space-y-1.5">
              {MAIL.map(([label, address]) => (
                <li key={address} className="text-sm">
                  <span className="text-slate-500">{label} · </span>
                  <a href={`mailto:${address}`} className="text-slate-200 hover:text-white">
                    {address}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {FOOTER.map((column) => (
            <div key={column.title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.href === "#book-demo" ? (
                      <button type="button" onClick={onRequestDemo} className="text-sm text-slate-300 hover:text-white">
                        {link.label}
                      </button>
                    ) : (
                      <a
                        href={link.href}
                        {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                        className="text-sm text-slate-300 hover:text-white"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Kapiital Systems Pvt Ltd.</p>
          <p>Engineered intelligence for finance. Bangalore · Hyderabad · Mumbai.</p>
        </div>
      </div>
    </footer>
  );
}
