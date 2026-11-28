import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import { ScrollTrigger, useGSAP } from "../gsap";

// ---------------------------------------------------------------------------
// Frame sequence configuration
// Served from /frames, which maps to the project "Frames" folder.
// Current extract: 101 PNGs, 1920×1080
//   Laptop_product_animation_and_sof…_5235fb0e_1080p-0001.png
//   through …-0101.png
//
// Drop in a new extract and update these values. Example:
//   FRAME_COUNT = 180
//   FRAME_EXTENSION = "webp"
//   FRAME_INDEX_PAD = 4
//   FRAME_PATH_PATTERN = "/frames/frame_{index}.{ext}"
// ---------------------------------------------------------------------------
const FRAME_COUNT = 101;
const FRAME_EXTENSION = "png";
const FRAME_INDEX_PAD = 4;
const FRAME_PATH_PATTERN = `/frames/Laptop_product_animation_and_sof\u2026_5235fb0e_1080p-{index}.{ext}`;

const FRAME_DECODE_WIDTH = 1100;
const DECODE_CONCURRENCY = 5;
// Shorter than a full 400vh so the story keeps pace with a normal scroll.
// Adjacent frames are crossfaded, which is what makes 55 sources feel continuous.
const HERO_SCROLL_VIEWPORTS = 3.4;
const MAX_CANVAS_DPR = 1.25;

// Gemini sparkles on the lower-right floor of every 1920×1080 frame.
// Each box is a few pixels larger than the mark so its edges are clean floor.
const CORNER_MARKS = [
  { x: 1694 / 1920, y: 854 / 1080, w: 132 / 1920, h: 94 / 1080 },
  { x: 1808 / 1920, y: 968 / 1080, w: 64 / 1920, h: 56 / 1080 },
];

const CALLOUTS = [
  {
    id: "stack",
    start: 0,
    end: 0.18,
    fadeIn: false,
    side: "left",
    kicker: "One lending system",
    title: "Origination, servicing and collections, running as one system your institution controls.",
  },
  {
    id: "squarenow",
    start: 0.15,
    end: 0.36,
    side: "right",
    kicker: "SquareNow",
    title: "The AI lending OS for NBFCs, MFIs and co-operatives.",
    detail: "LOS and LMS on one stack. Live in 4–6 weeks.",
  },
  {
    id: "paisanow",
    start: 0.33,
    end: 0.54,
    side: "left",
    kicker: "PaisaNow",
    title: "Agent-led lending for DSAs, correspondents and field officers.",
    detail: "Multi-lender. Multi-product. From the field to disbursal.",
  },
  {
    id: "getitnow",
    start: 0.51,
    end: 0.7,
    side: "right",
    kicker: "GetItNow",
    title: "Plug in once. Source from many lending service providers.",
    detail: "A B2B network for NBFCs and banks.",
  },
  {
    id: "smile",
    start: 0.67,
    end: 0.86,
    side: "left",
    kicker: "SMILE-MaaS",
    title: "We run the back office. You keep the credit policy.",
    detail: "Onboarding, KYC, credit, disbursement, collections and reporting.",
  },
  {
    id: "platform",
    start: 0.84,
    end: 1,
    fadeOut: false,
    side: "center",
    kicker: "The financial brain.",
    title: "Meet Kapiital Systems.",
    cta: true,
  },
];

let sharedFrames = null;
let sharedTask = null;
const progressListeners = new Set();

function emitProgress(value) {
  progressListeners.forEach((listener) => listener(value));
}

function frameSrc(frameNumber) {
  const index = String(frameNumber).padStart(FRAME_INDEX_PAD, "0");
  const path = encodeURI(FRAME_PATH_PATTERN.replaceAll("{index}", index).replaceAll("{ext}", FRAME_EXTENSION));
  const base = import.meta.env.BASE_URL || "/";
  if (path.startsWith("/") && base !== "/") {
    return `${base.replace(/\/$/, "")}${path}`;
  }
  return path;
}

function inpaintFloor(ctx, x, y, width, height) {
  if (width < 3 || height < 3) return;
  const patch = ctx.getImageData(x, y, width, height);
  const data = patch.data;
  const at = (px, py) => (py * width + px) * 4;

  for (let py = 1; py < height - 1; py += 1) {
    const ty = py / (height - 1);
    for (let px = 1; px < width - 1; px += 1) {
      const tx = px / (width - 1);
      const top = at(px, 0);
      const bottom = at(px, height - 1);
      const left = at(0, py);
      const right = at(width - 1, py);
      const dest = at(px, py);
      for (let channel = 0; channel < 3; channel += 1) {
        const across = data[left + channel] * (1 - tx) + data[right + channel] * tx;
        const down = data[top + channel] * (1 - ty) + data[bottom + channel] * ty;
        data[dest + channel] = (across + down) / 2;
      }
    }
  }

  ctx.putImageData(patch, x, y);
}

async function stripCornerMark(bitmap) {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return bitmap;
  ctx.drawImage(bitmap, 0, 0);

  CORNER_MARKS.forEach((mark) => {
    const x = Math.round(mark.x * bitmap.width);
    const y = Math.round(mark.y * bitmap.height);
    const width = Math.round(mark.w * bitmap.width);
    const height = Math.round(mark.h * bitmap.height);
    if (x >= 0 && y >= 0 && x + width <= bitmap.width && y + height <= bitmap.height) {
      inpaintFloor(ctx, x, y, width, height);
    }
  });

  const cleaned = await createImageBitmap(canvas);
  bitmap.close?.();
  return cleaned;
}

async function decodeFrame(frameNumber) {
  const src = frameSrc(frameNumber);
  const response = await fetch(src);
  if (!response.ok) {
    throw new Error(`Could not load ${src} (${response.status}). Check FRAME_COUNT, FRAME_PATH_PATTERN, and FRAME_EXTENSION.`);
  }
  const blob = await response.blob();
  const height = Math.round((FRAME_DECODE_WIDTH * 9) / 16);
  let bitmap;
  try {
    bitmap = await createImageBitmap(blob, {
      resizeWidth: FRAME_DECODE_WIDTH,
      resizeHeight: height,
      resizeQuality: "medium",
    });
  } catch {
    bitmap = await createImageBitmap(blob);
  }
  return stripCornerMark(bitmap);
}

function loadFrames() {
  if (sharedFrames) return Promise.resolve(sharedFrames);
  if (sharedTask) return sharedTask;

  sharedTask = (async () => {
    const frames = new Array(FRAME_COUNT);
    let cursor = 0;
    let completed = 0;

    async function worker() {
      while (cursor < FRAME_COUNT) {
        const index = cursor;
        cursor += 1;
        frames[index] = await decodeFrame(index + 1);
        completed += 1;
        emitProgress(completed / FRAME_COUNT);
      }
    }

    await Promise.all(Array.from({ length: Math.min(DECODE_CONCURRENCY, FRAME_COUNT) }, () => worker()));
    sharedFrames = frames;
    emitProgress(1);
    return frames;
  })().catch((error) => {
    sharedTask = null;
    throw error;
  });

  return sharedTask;
}

function smoothstep(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function calloutOpacity(progress, callout) {
  const { start, end, fadeIn = true, fadeOut = true } = callout;
  if (progress < start || progress > end) return 0;
  const fade = Math.min(0.06, (end - start) * 0.45);
  if (fadeIn && progress < start + fade) return smoothstep((progress - start) / fade);
  if (fadeOut && progress > end - fade) return smoothstep((end - progress) / fade);
  return 1;
}

function activeCallout(progress) {
  let best = null;
  let bestOpacity = 0;
  CALLOUTS.forEach((callout) => {
    const opacity = calloutOpacity(progress, callout);
    if (opacity > bestOpacity) {
      best = callout;
      bestOpacity = opacity;
    }
  });
  return best;
}

export default function FrameSequence({ onBookDemo }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const indexRef = useRef(-1);
  const calloutRefs = useRef([]);
  const hintRef = useRef(null);
  const liveRef = useRef(null);
  const activeCalloutRef = useRef("");
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const onProgress = (value) => {
      if (!cancelled) setProgress(value);
    };
    progressListeners.add(onProgress);

    if (sharedFrames) {
      framesRef.current = sharedFrames;
      setProgress(1);
      setReady(true);
    } else {
      loadFrames()
        .then((frames) => {
          if (cancelled) return;
          framesRef.current = frames;
          setReady(true);
        })
        .catch((loadError) => {
          if (cancelled) return;
          setError(loadError.message || "Unable to preload frames.");
        });
    }

    return () => {
      cancelled = true;
      progressListeners.delete(onProgress);
    };
  }, [attempt]);

  useGSAP(
    () => {
      if (!ready) {
        document.documentElement.style.overflow = "hidden";
        return () => {
          document.documentElement.style.overflow = "";
        };
      }

      document.documentElement.style.overflow = "";
      const canvas = canvasRef.current;
      const section = sectionRef.current;
      if (!canvas || !section) return undefined;

      const context = canvas.getContext("2d", { alpha: false, desynchronized: true });
      const dots = [...section.querySelectorAll("[data-dot]")];
      let raf = 0;
      let latest = 0;

      const resizeCanvas = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_CANVAS_DPR);
        const width = Math.max(1, Math.round(rect.width * dpr));
        const height = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
      };

      const frameRect = (image) => {
        const width = canvas.width;
        const height = canvas.height;
        const cssWidth = canvas.getBoundingClientRect().width || width;
        const dpr = width / cssWidth;
        const header = document.querySelector("header");
        const navCss = header ? header.getBoundingClientRect().height : 76;
        const top = Math.round(navCss * dpr);
        const bottom = Math.round(20 * dpr);
        const side = Math.round(20 * dpr);
        const boxW = Math.max(1, width - side * 2);
        const boxH = Math.max(1, height - top - bottom);
        const scale = Math.min(boxW / image.width, boxH / image.height);
        const drawWidth = image.width * scale;
        const drawHeight = image.height * scale;
        return {
          width,
          height,
          dx: (width - drawWidth) / 2,
          dy: top + (boxH - drawHeight) / 2,
          drawWidth,
          drawHeight,
        };
      };

      const extendEdges = (image, rect) => {
        const { width, height, dx, dy, drawWidth, drawHeight } = rect;
        const strip = Math.max(4, Math.round(image.width * 0.015));
        const right = width - (dx + drawWidth);
        const below = height - (dy + drawHeight);
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "low";

        if (dy > 0) {
          context.drawImage(image, 0, 0, image.width, strip, dx, 0, drawWidth, dy + 1);
        }
        if (below > 0) {
          context.drawImage(
            image,
            0,
            image.height - strip,
            image.width,
            strip,
            dx,
            dy + drawHeight - 1,
            drawWidth,
            below + 1
          );
        }
        if (dx > 0) {
          context.drawImage(image, 0, 0, strip, image.height, 0, dy, dx + 1, drawHeight);
        }
        if (right > 0) {
          context.drawImage(
            image,
            image.width - strip,
            0,
            strip,
            image.height,
            dx + drawWidth - 1,
            dy,
            right + 1,
            drawHeight
          );
        }
        if (dx > 0 && dy > 0) {
          context.drawImage(image, 0, 0, strip, strip, 0, 0, dx + 1, dy + 1);
          context.drawImage(image, image.width - strip, 0, strip, strip, dx + drawWidth - 1, 0, right + 1, dy + 1);
        }
        if (dx > 0 && below > 0) {
          context.drawImage(image, 0, image.height - strip, strip, strip, 0, dy + drawHeight - 1, dx + 1, below + 1);
          context.drawImage(
            image,
            image.width - strip,
            image.height - strip,
            strip,
            strip,
            dx + drawWidth - 1,
            dy + drawHeight - 1,
            right + 1,
            below + 1
          );
        }
      };

      const paintFrame = (image, alpha) => {
        const rect = frameRect(image);
        context.globalAlpha = alpha;
        extendEdges(image, rect);
        context.imageSmoothingQuality = "medium";
        context.drawImage(image, rect.dx, rect.dy, rect.drawWidth, rect.drawHeight);
      };

      const paintBlend = (value) => {
        const frames = framesRef.current;
        const last = frames.length - 1;
        if (last < 0) return;
        const exact = value * last;
        const index = Math.min(last, Math.max(0, Math.floor(exact)));
        const next = Math.min(last, index + 1);
        const mix = exact - index;
        const base = frames[index];
        const over = frames[next];
        if (!base) return;

        context.globalAlpha = 1;
        context.fillStyle = "#070D19";
        context.fillRect(0, 0, canvas.width, canvas.height);
        paintFrame(base, 1);
        if (over && over !== base && mix > 0.001) paintFrame(over, mix);
        context.globalAlpha = 1;

        if (index !== indexRef.current) {
          indexRef.current = index;
          section.dataset.frame = String(index + 1);
        }
      };

      const updateChrome = (value) => {
        CALLOUTS.forEach((callout, index) => {
          const node = calloutRefs.current[index];
          if (!node) return;
          const opacity = calloutOpacity(value, callout);
          const shift = callout.side === "right" ? 18 : callout.side === "left" ? -18 : 12;
          node.style.opacity = String(opacity);
          node.style.visibility = opacity < 0.02 ? "hidden" : "visible";
          node.style.transform = `translate3d(${(1 - opacity) * shift}px, ${(1 - opacity) * 10}px, 0)`;
        });

        if (hintRef.current) {
          const hint = value <= 0 ? 1 : value >= 0.08 ? 0 : 1 - value / 0.08;
          hintRef.current.style.opacity = String(hint);
          hintRef.current.style.visibility = hint < 0.02 ? "hidden" : "visible";
        }

        const current = activeCallout(value);
        const currentId = current?.id || "";
        if (currentId !== activeCalloutRef.current) {
          activeCalloutRef.current = currentId;
          if (liveRef.current) {
            liveRef.current.textContent = current ? `${current.kicker}. ${current.title}` : "";
          }
          dots.forEach((dot) => {
            const on = dot.dataset.dot === currentId;
            dot.style.background = on ? "#00E5FF" : "rgba(255,255,255,0.28)";
            dot.style.transform = on ? "scale(1.7)" : "scale(1)";
          });
        }
      };

      const render = (value) => {
        latest = value;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          paintBlend(latest);
          updateChrome(latest);
        });
      };

      resizeCanvas();
      indexRef.current = -1;
      paintBlend(0);
      updateChrome(0);

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * HERO_SCROLL_VIEWPORTS}`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.45,
        invalidateOnRefresh: true,
        onUpdate: (self) => render(self.progress),
        onRefresh: (self) => {
          resizeCanvas();
          indexRef.current = -1;
          paintBlend(self.progress);
          updateChrome(self.progress);
        },
      });

      const onResize = () => {
        resizeCanvas();
        indexRef.current = -1;
        paintBlend(trigger.progress);
        updateChrome(trigger.progress);
      };
      window.addEventListener("resize", onResize);

      return () => {
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
        document.documentElement.style.overflow = "";
      };
    },
    { dependencies: [ready], scope: sectionRef, revertOnUpdate: true }
  );

  const percent = Math.round(progress * 100);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative h-dvh w-full overflow-hidden bg-[#070D19]"
      aria-label="Scroll story: from a paper NBFC desk to Kapiital Systems"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070D19]/80 to-transparent" />

      <div ref={liveRef} className="sr-only" aria-live="polite" />

      {CALLOUTS.map((callout, index) => {
        const centered = callout.side === "center";
        return (
        <div
          key={callout.id}
          className={
            centered
              ? "pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6"
              : callout.side === "right"
                ? "pointer-events-none absolute inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-28 sm:w-[min(20rem,32vw)] lg:right-10 xl:right-16"
                : "pointer-events-none absolute inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-auto sm:left-6 sm:top-28 sm:w-[min(20rem,32vw)] lg:left-10 xl:left-16"
          }
        >
          <div
            ref={(node) => {
              calloutRefs.current[index] = node;
            }}
            className={`invisible relative w-full will-change-[opacity,transform] ${
              centered ? "max-w-2xl pb-1 text-center sm:pb-3" : "glass-panel rounded-3xl p-5 sm:p-6"
            }`}
          >
            {centered ? (
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-[-3.5rem] h-[calc(100%+4.5rem)] w-[100vw] -translate-x-1/2 bg-gradient-to-t from-[#070D19] via-[#070D19]/75 to-transparent"
              />
            ) : null}
            <p className={`text-[11px] font-semibold uppercase tracking-[0.26em] text-[#00E5FF] ${centered ? "relative" : ""}`}>{callout.kicker}</p>
            <h2
              className={`mt-3 font-semibold tracking-tight text-white ${
                centered ? "relative text-2xl leading-tight sm:text-4xl" : "text-lg leading-snug sm:text-xl"
              }`}
            >
              {callout.cta ? (
                <>
                  Meet <span className="text-metal">Kapiital Systems</span>.
                </>
              ) : (
                callout.title
              )}
            </h2>
            {callout.detail ? <p className="mt-3 text-sm leading-relaxed text-slate-300">{callout.detail}</p> : null}
            {callout.cta ? (
              <button
                type="button"
                onClick={onBookDemo}
                className="pointer-events-auto group relative z-[1] mt-4 inline-flex items-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold text-[#041018] shadow-[0_0_32px_rgba(0,229,255,0.4)]"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-[#00E5FF] via-[#b8fbff] to-[#D4AF37]" />
                <span className="absolute inset-0 bg-gradient-to-r from-[#D4AF37] to-[#2563EB] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="relative">Book a Live Demo</span>
                <ArrowRight className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
        );
      })}

      <div
        ref={hintRef}
        className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.34em] text-white/70">Scroll</span>
        <span className="h-12 w-px bg-gradient-to-b from-[#00E5FF] to-transparent" />
      </div>

      <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-3 lg:flex" aria-hidden="true">
        {CALLOUTS.map((callout) => (
          <span key={callout.id} data-dot={callout.id} className="h-1.5 w-1.5 rounded-full bg-white/25 transition-transform" />
        ))}
      </div>

      {createPortal(
        <div
          className={`loader fixed inset-0 z-[80] flex items-center justify-center bg-[#070D19] ${ready && !error ? "loader-hide" : ""}`}
          role="status"
          aria-live="polite"
          aria-hidden={ready && !error}
        >
          <div className="w-[min(22rem,calc(100%-3rem))] text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#D4AF37]">Kapiital Systems</p>
            <p className="mt-3 text-lg font-medium tracking-tight text-white">
              {error ? "Frames could not be loaded" : "Preparing the lending sequence"}
            </p>
            {error ? (
              <>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{error}</p>
                <button
                  type="button"
                  className="mt-6 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#041018]"
                  onClick={() => {
                    sharedTask = null;
                    sharedFrames = null;
                    setError("");
                    setProgress(0);
                    setReady(false);
                    setAttempt((value) => value + 1);
                  }}
                >
                  Try again
                </button>
              </>
            ) : (
              <>
                <div className="relative mt-8 h-[3px] overflow-hidden rounded-full bg-white/10">
                  <div
                    className="relative h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#00E5FF] to-[#D4AF37]"
                    style={{ width: `${percent}%` }}
                  >
                    <span className="loader-bar-sheen" />
                  </div>
                </div>
                <p className="nums mt-4 text-sm tracking-[0.2em] text-slate-300">{String(percent).padStart(3, "0")}%</p>
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
