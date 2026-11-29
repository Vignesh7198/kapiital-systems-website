import { useCallback, useState } from "react";
import { ArrowRight } from "lucide-react";
import Navbar from "./components/Navbar";
import Story from "./components/Story";
import DemoModal from "./components/DemoModal";

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false);
  const openDemo = useCallback(() => setDemoOpen(true), []);
  const closeDemo = useCallback(() => setDemoOpen(false), []);

  return (
    <>
      <a
        href="#close"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper"
      >
        Skip to content
      </a>
      <Navbar onRequestDemo={openDemo} />
      <main>
        <Story />
        <section id="close" className="bg-paper px-6 py-28 sm:px-10 sm:py-36">
          <div className="mx-auto max-w-3xl">
            <img
              src="/brand/kapiital-mark@2x.png"
              alt=""
              width={86}
              height={88}
              className="h-12 w-12 object-contain"
            />
            <h2 className="mt-8 text-4xl font-semibold tracking-tight text-ink sm:text-6xl">Kapiital Systems</h2>
            <p className="mt-5 max-w-xl text-xl leading-snug text-ink/75 sm:text-2xl">
              The financial brain for institutional lending.
            </p>
            <button
              type="button"
              onClick={openDemo}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper"
            >
              Talk to us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="mt-8 text-sm text-ink/60">
              <a href="mailto:sales@kapiital.com" className="underline decoration-ink/25 underline-offset-4">
                sales@kapiital.com
              </a>
            </p>
            <p className="mt-2 text-sm text-ink/45">Bangalore · Hyderabad · Mumbai</p>
          </div>
        </section>
      </main>
      <DemoModal open={demoOpen} onClose={closeDemo} />
    </>
  );
}
