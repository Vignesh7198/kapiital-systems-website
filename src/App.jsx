import { useCallback, useState } from "react";
import Navbar from "./components/Navbar";
import Story from "./components/Story";
import StudioBackdrop from "./components/StudioBackdrop";
import LowerPage from "./components/LowerPage";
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
        <div className="studio-stage relative">
          <StudioBackdrop />
          <div className="relative z-[1]">
            <LowerPage onRequestDemo={openDemo} />
          </div>
        </div>
      </main>
      <DemoModal open={demoOpen} onClose={closeDemo} />
    </>
  );
}
