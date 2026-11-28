import { useCallback, useState } from "react";
import Navbar from "./components/Navbar";
import FrameSequence from "./components/FrameSequence";
import Solutions from "./components/Solutions";
import Modules from "./components/Modules";
import Metrics from "./components/Metrics";
import ModulePreview from "./components/ModulePreview";
import Security from "./components/Security";
import About from "./components/About";
import CtaFooter from "./components/CtaFooter";
import DemoModal from "./components/DemoModal";

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false);
  const openDemo = useCallback(() => setDemoOpen(true), []);
  const closeDemo = useCallback(() => setDemoOpen(false), []);

  return (
    <>
      <a
        href="#suite"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[#00E5FF] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#041018]"
      >
        Skip to content
      </a>
      <Navbar onRequestDemo={openDemo} />
      <main>
        <FrameSequence onBookDemo={openDemo} />
        <Solutions />
        <ModulePreview />
        <Modules />
        <Metrics />
        <Security />
        <About onRequestDemo={openDemo} />
        <CtaFooter onRequestDemo={openDemo} />
      </main>
      <DemoModal open={demoOpen} onClose={closeDemo} />
    </>
  );
}
