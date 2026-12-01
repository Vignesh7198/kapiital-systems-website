import { gsap, ScrollTrigger } from "../gsap";

const afterHero = {
  refreshPriority: -1,
  invalidateOnRefresh: true,
};

function nodes(root, selector) {
  return gsap.utils.toArray(selector, root);
}

function mark(links, id) {
  links.forEach((link) => {
    link.classList.toggle("is-on", link.getAttribute("href") === `#${id}`);
  });
}

function stepIndex(progress, count) {
  if (count <= 1) return 0;
  return Math.min(count - 1, Math.floor(progress * count));
}

export function bindLowerMotion(root) {
  if (!root) return () => {};

  const links = nodes(root, "[data-rail]");
  const chapterTriggers = [];
  nodes(root, "[data-chapter]").forEach((chapter) => {
    chapterTriggers.push(
      ScrollTrigger.create({
        trigger: chapter,
        start: "top 55%",
        end: "bottom 45%",
        ...afterHero,
        onToggle: () => {
          const active = chapterTriggers.find((trigger) => trigger.isActive);
          if (!active) return;
          mark(links, active.trigger.id);
        },
      })
    );
  });

  const motion = gsap.matchMedia();

  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const who = root.querySelector("#close");
    const names = nodes(who, ".who-name");
    const whoRule = who.querySelector(".who-rule");

    ScrollTrigger.create({
      trigger: who,
      start: "top top",
      end: "+=110%",
      pin: true,
      anticipatePin: 1,
      ...afterHero,
      onUpdate: (self) => {
        const index = stepIndex(self.progress, names.length);
        names.forEach((name, item) => name.classList.toggle("is-on", item === index));
        if (whoRule) whoRule.style.transform = `scaleX(${0.12 + self.progress * 0.88})`;
      },
    });

    nodes(root, "[data-scrub='title']").forEach((block) => {
      const chapter = block.closest("article, section") || block;
      gsap.fromTo(
        block,
        { y: 72 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: chapter,
            start: "top bottom",
            end: "top 38%",
            scrub: 0.6,
            ...afterHero,
          },
        }
      );
    });

    nodes(root, ".product-name").forEach((title) => {
      const chapter = title.closest("[data-chapter]");
      const track = title.querySelector(".product-name-track");
      const letters = nodes(title, ".product-letter");
      if (!chapter || !track || !letters.length) return;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: chapter,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          ...afterHero,
        },
      });

      tl.fromTo(
        track,
        { y: () => window.innerHeight * 0.22, scale: 0.72 },
        { y: () => window.innerHeight * -0.2, scale: 1, duration: 1 },
        0
      );

      tl.fromTo(
        letters,
        { yPercent: 130 },
        { yPercent: 0, duration: 0.2, stagger: 0.016 },
        0.05
      );
    });

    nodes(root, ".chapter-rule").forEach((rule) => {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          transformOrigin: "left center",
          scrollTrigger: {
            trigger: rule,
            start: "top 88%",
            end: "top 42%",
            scrub: true,
            ...afterHero,
          },
        }
      );
    });

    nodes(root, ".product-mark").forEach((mark) => {
      const chapter = mark.closest("[data-chapter]");
      if (!chapter) return;
      gsap.fromTo(
        mark,
        { y: 110, scale: 0.86 },
        {
          y: -70,
          scale: 1,
          ease: "none",
          transformOrigin: "center center",
          scrollTrigger: {
            trigger: chapter,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            ...afterHero,
          },
        }
      );
    });

    const smile = root.querySelector("#smile");
    const steps = nodes(smile, ".smile-step");
    ScrollTrigger.create({
      trigger: smile,
      start: "top top",
      end: "+=150%",
      pin: true,
      anticipatePin: 1,
      ...afterHero,
      onToggle: (self) => {
        if (self.isActive) mark(links, "smile");
      },
      onUpdate: (self) => {
        const index = stepIndex(self.progress, steps.length);
        steps.forEach((step, item) => step.classList.toggle("is-on", item === index));
      },
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  motion.add("(prefers-reduced-motion: reduce)", () => {
    root.querySelectorAll(".who-name, .smile-step").forEach((item) => item.classList.add("is-on"));
  });

  return () => {
    chapterTriggers.forEach((trigger) => trigger.kill());
    motion.revert();
  };
}
