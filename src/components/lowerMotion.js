import { gsap, ScrollTrigger } from "../gsap";

function nodes(root, selector) {
  return gsap.utils.toArray(selector, root);
}

export function bindLowerMotion(root) {
  if (!root) return () => {};

  const motion = gsap.matchMedia();

  motion.add("(prefers-reduced-motion: no-preference) and (min-width: 721px)", () => {
    nodes(root, "[data-edit]").forEach((section) => {
      const lines = nodes(section, ".edit-line");
      if (lines.length < 2) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * lines.length * 0.45)}`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.35,
        invalidateOnRefresh: true,
        refreshPriority: -1,
        onUpdate(self) {
          const index = Math.min(lines.length - 1, Math.floor(self.progress * lines.length));
          lines.forEach((line, item) => line.classList.toggle("is-on", item === index));
        },
      });
    });
  });

  return () => {
    motion.revert();
  };
}
