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

    nodes(root, "[data-scrub='rise']").forEach((block) => {
      gsap.fromTo(
        block,
        { y: 52 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: block,
            start: "top 94%",
            end: "top 62%",
            scrub: true,
            ...afterHero,
          },
        }
      );
    });

    nodes(root, ".chapter-bridge").forEach((bridge) => {
      const rule = bridge.querySelector(".chapter-bridge-rule");
      const index = bridge.querySelector(".chapter-bridge-index");
      if (rule) {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: bridge,
              start: "top 90%",
              end: "top 40%",
              scrub: true,
              ...afterHero,
            },
          }
        );
      }
      if (index) {
        gsap.fromTo(
          index,
          { yPercent: 70 },
          {
            yPercent: -12,
            ease: "none",
            scrollTrigger: {
              trigger: bridge,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              ...afterHero,
            },
          }
        );
      }
    });

    nodes(root, ".chapter-glow, .who-glow").forEach((glow) => {
      const trigger = glow.closest("article, section") || glow;
      const lift = glow.classList.contains("who-glow-amber") || glow.classList.contains("footer-glow-teal");
      gsap.fromTo(
        glow,
        { y: lift ? -36 : 56 },
        {
          y: lift ? 48 : -72,
          ease: "none",
          scrollTrigger: {
            trigger,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            ...afterHero,
          },
        }
      );
    });

    const footer = root.querySelector("#contact");
    if (footer) {
      const intro = footer.querySelector(".footer-intro");
      const desks = nodes(footer, ".footer-desk");
      const bands = nodes(footer, ".footer-spectrum span");
      if (bands.length) {
        gsap.fromTo(
          bands,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            stagger: 0.05,
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: footer,
              start: "top 94%",
              end: "top 58%",
              scrub: true,
              ...afterHero,
            },
          }
        );
      }
      if (intro) {
        gsap.fromTo(
          intro,
          { y: 72 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: footer,
              start: "top bottom",
              end: "top 46%",
              scrub: true,
              ...afterHero,
            },
          }
        );
      }
      if (desks.length) {
        gsap.fromTo(
          desks,
          { y: 96 },
          {
            y: 0,
            ease: "none",
            stagger: 0.07,
            scrollTrigger: {
              trigger: footer.querySelector(".footer-desks") || footer,
              start: "top 92%",
              end: "top 50%",
              scrub: true,
              ...afterHero,
            },
          }
        );
      }
      nodes(footer, ".footer-glow").forEach((glow, item) => {
        gsap.fromTo(
          glow,
          { y: item ? 30 : -24 },
          {
            y: item ? -80 : 70,
            ease: "none",
            scrollTrigger: {
              trigger: footer,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              ...afterHero,
            },
          }
        );
      });
    }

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
