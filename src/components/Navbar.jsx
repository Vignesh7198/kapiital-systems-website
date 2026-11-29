import { ArrowRight } from "lucide-react";
import Logo from "./Logo";

export default function Navbar({ onRequestDemo }) {
  function goTop(event) {
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="bg-gradient-to-b from-paper via-paper/80 to-transparent">
        <nav className="mx-auto flex items-center justify-between px-5 py-4 sm:px-8" aria-label="Primary">
          <a href="#top" onClick={goTop} className="pointer-events-auto rounded-full">
            <Logo />
          </a>
          <button
            type="button"
            onClick={onRequestDemo}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper"
          >
            Talk to us
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </header>
  );
}
