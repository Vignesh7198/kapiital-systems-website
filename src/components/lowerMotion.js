import { gsap, ScrollTrigger } from "../gsap";

const afterHero = {
  refreshPriority: -1,
  invalidateOnRefresh: true,
};

function nodes(root, selector) {
  return gsap.utils.toArray(selector, root);
}

function stepIndex(progress, count) {
  if (count <= 1) return 0;
  return Math.min(count - 1, Math.floor(progress * count));
}

const FILM_FRAME = 1 / 24;

function quantizeFilm(time, duration) {
  const last = Math.max(0, duration - FILM_FRAME);
  const clamped = Math.min(last, Math.max(0, time));
  return Math.min(last, Math.round(clamped / FILM_FRAME) * FILM_FRAME);
}

function filmProgress(mark) {
  const rect = mark.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const start = vh + Math.min(rect.height * 0.08, vh * 0.1);
  const end = vh * 0.46 - rect.height / 2;
  const span = start - end;
  if (span <= 1) return rect.top <= end ? 1 : 0;
  return Math.min(1, Math.max(0, (start - rect.top) / span));
}

function paintMark(video, canvas) {
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!width || !height || !canvas) return;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  context.clearRect(0, 0, width, height);
  context.drawImage(video, 0, 0, width, height);
  const image = context.getImageData(0, 0, width, height);
  const pixels = image.data;
  for (let index = 0; index < pixels.length; index += 4) {
    const distance = Math.hypot(255 - pixels[index], pixels[index + 1], 255 - pixels[index + 2]);
    if (distance < 80) pixels[index + 3] = 0;
    else if (distance < 140) pixels[index + 3] = Math.round(((distance - 80) / 60) * 255);
    else pixels[index + 3] = 255;
  }
  context.putImageData(image, 0, 0);
}

function bindProductFilms(root, reduce) {
  const releases = [];

  nodes(root, "[data-product-video]").forEach((video) => {
    const mark = video.closest(".product-mark");
    const canvas = mark?.querySelector("canvas");
    if (!mark || !canvas) return;
    const paint = () => paintMark(video, canvas);
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.playsInline = true;
    video.pause();

    let seeking = false;
    let hops = 0;
    let hopAt = -1;
    let target = 0;
    let raf = 0;

    const stop = () => {
      if (!video.paused) video.pause();
    };

    const seek = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      if (seeking && !video.seeking) seeking = false;
      if (video.seeking || seeking) return;
      const wanted = quantizeFilm(target, duration);
      if (Math.abs(video.currentTime - wanted) < FILM_FRAME * 0.45) return;
      if (hopAt !== wanted) {
        hopAt = wanted;
        hops = 0;
      }
      if (hops >= 3) return;
      hops += 1;
      seeking = true;
      try {
        video.currentTime = wanted;
      } catch {
        seeking = false;
        return;
      }
      if (!video.seeking) seeking = false;
    };

    const sync = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const progress = reduce ? 0 : filmProgress(mark);
      target = progress * Math.max(0, duration - FILM_FRAME);
      if (!video.paused) video.pause();
      seek();
      if (!video.seeking && !seeking) paint();
    };

    const onSeeked = () => {
      seeking = false;
      paint();
      seek();
    };

    const schedule = () => {
      if (reduce || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        sync();
      });
    };

    video.addEventListener("play", stop);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("loadedmetadata", sync);
    video.addEventListener("loadeddata", sync);
    if (!reduce) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", sync);
    }
    sync();

    releases.push(() => {
      if (raf) cancelAnimationFrame(raf);
      video.removeEventListener("play", stop);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadedmetadata", sync);
      video.removeEventListener("loadeddata", sync);
      if (!reduce) {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", sync);
      }
      video.pause();
    });
  });

  return () => releases.forEach((release) => release());
}

function bindProductChapters(root, { pin }) {
  nodes(root, "[data-product]").forEach((chapter) => {
    const head = chapter.querySelector(".product-head");
    const cards = nodes(chapter, ".product-card");
    if (!head || !cards.length) return;

    gsap.fromTo(
      head,
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: chapter,
          start: "top bottom",
          end: "top top",
          scrub: 0.35,
          ...afterHero,
        },
      }
    );

    if (!pin) {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              end: "top 64%",
              scrub: 0.35,
              ...afterHero,
            },
          }
        );
      });
      return;
    }

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: chapter,
        start: "top top",
        end: () => `+=${cards.length * 34}%`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.4,
        ...afterHero,
      },
    });

    cards.forEach((card, index) => {
      timeline.fromTo(
        card,
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5 },
        index * 0.55
      );
    });
  });
}

export function bindLowerMotion(root) {
  if (!root) return () => {};

  const motion = gsap.matchMedia();

  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const releaseFilms = bindProductFilms(root, false);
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
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        }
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
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        }
      );
    });
    return releaseFilms;
  });

  motion.add("(prefers-reduced-motion: no-preference) and (min-width: 721px)", () => {
    bindProductChapters(root, { pin: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  motion.add("(prefers-reduced-motion: no-preference) and (max-width: 720px)", () => {
    bindProductChapters(root, { pin: false });
  });

  motion.add("(prefers-reduced-motion: reduce)", () => {
    root.querySelectorAll(".who-name").forEach((item) => item.classList.add("is-on"));
    return bindProductFilms(root, true);
  });

  return () => {
    motion.revert();
  };
}
