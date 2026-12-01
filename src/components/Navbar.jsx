import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import Logo from "./Logo";
import { ScrollTrigger, useGSAP } from "../gsap";

const LINKS = [
  ["suite", "Suite"],
  ["smile", "SMILE"],
  ["security", "Security"],
];

function goTo(event, id) {
  event.preventDefault();
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

export default function Navbar({ onRequestDemo }) {
  const headerRef = useRef(null);

  useGSAP(() => {
    const header = headerRef.current;
    const close = document.querySelector("#close");
    const suite = document.querySelector("#suite");
    const contact = document.querySelector("#contact");
    if (!header || !close || !suite || !contact) return;

    const priority = { refreshPriority: -2 };
    ScrollTrigger.create({
      trigger: close,
      start: "top 72px",
      endTrigger: suite,
      end: "top 72px",
      ...priority,
      toggleClass: { targets: header, className: "nav-solid" },
    });
    ScrollTrigger.create({
      trigger: suite,
      start: "top 72px",
      endTrigger: contact,
      end: "top 72px",
      ...priority,
      toggleClass: { targets: header, className: "nav-dark" },
    });
    ScrollTrigger.create({
      trigger: contact,
      start: "top 72px",
      end: "max",
      ...priority,
      toggleClass: { targets: header, className: "nav-solid" },
    });
  }, { scope: headerRef });

  function goTop(event) {
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <header ref={headerRef} className="pointer-events-none fixed inset-x-0 top-0 z-50 text-ink">
      <div className="nav-wash relative">
        <div className="nav-solid-fill pointer-events-none absolute inset-0" aria-hidden="true" />
        <nav className="relative mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4 sm:px-8" aria-label="Primary">
          <a href="#top" onClick={goTop} className="pointer-events-auto rounded-full">
            <Logo />
          </a>
          <div className="nav-links pointer-events-auto hidden items-center gap-7 text-sm font-medium md:flex">
            {LINKS.map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={(event) => goTo(event, id)}>
                {label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={onRequestDemo}
            className="nav-cta pointer-events-auto inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper"
          >
            Talk to us
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </header>
  );
}
