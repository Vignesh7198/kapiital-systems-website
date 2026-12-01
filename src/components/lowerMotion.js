import { gsap, ScrollTrigger } from "../gsap";

const afterHero = {
  refreshPriority: -1,
  invalidateOnRefresh: true,
};

function nodes(root, selector) {
  return gsap.utils.toArray(selector, root);
}

function reveal(items, options) {
  const stagger = options.stagger || 0;
  items.forEach((el, index) => {
    const delay = options.pair ? (index % 2) * stagger : index * stagger;
    gsap.from(el, {
      autoAlpha: 0,
      y: options.y ?? 28,
      x: options.x ?? 0,
      duration: options.duration ?? 0.9,
      delay,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: options.start || "top 84%",
        toggleActions: "play none none none",
        ...afterHero,
      },
    });
  });
}

export function bindLowerMotion(root) {
  if (!root) return () => {};

  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const rule = root.querySelector("[data-motion='rule']");
    if (rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: rule.parentElement,
            start: "top 90%",
            end: "top 62%",
            scrub: 0.45,
            ...afterHero,
          },
        }
      );
    }

    reveal(nodes(root, "[data-motion='kicker']"), { y: 14, duration: 0.7, start: "top 90%" });
    reveal(nodes(root, "[data-motion='arrive']"), { y: 48, duration: 1.05, start: "top 86%" });
    reveal(nodes(root, "[data-motion='copy']"), { y: 22, duration: 0.85, start: "top 88%" });
    reveal(nodes(root, "[data-motion='cell']"), { y: 22, duration: 0.75, stagger: 0.05, start: "top 90%" });
    reveal(nodes(root, "[data-motion='feature']"), { y: 64, duration: 1.15, start: "top 80%" });
    reveal(nodes(root, "[data-motion='card']"), { y: 44, duration: 1, stagger: 0.14, pair: true, start: "top 84%" });
    reveal(nodes(root, "[data-motion='step']"), { y: 16, x: 18, duration: 0.7, stagger: 0.035, start: "top 88%" });
    reveal(nodes(root, "[data-motion='fact']"), { y: 18, duration: 0.75, stagger: 0.06, start: "top 88%" });
    reveal(nodes(root, "[data-motion='mail']"), { y: 18, duration: 0.75, stagger: 0.06, start: "top 92%" });

    requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  return () => motion.revert();
}
