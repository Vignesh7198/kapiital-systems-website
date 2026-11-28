import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "../gsap";

// Scroll-scrubbed hero. The MP4 replaces the 101-frame PNG sequence.
// Pin length and callout timing match the previous sequence.
const HERO_SCROLL_VIEWPORTS = 3.4;
const SCRUB_SMOOTHING = 0.2;
const VIDEO_FPS = 24;
const FRAME_DURATION = 1 / VIDEO_FPS;
const MAX_CANVAS_DPR = 1.25;
const EDGE_SAMPLE_DEPTH = 4;

function heroSrc() {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}hero/hero-smooth.mp4`;
}

function quantizeFrame(time, duration) {
  const last = Math.max(0, duration - FRAME_DURATION);
  const clamped = Math.min(last, Math.max(0, time));
  const index = Math.round(clamped / FRAME_DURATION);
  return Math.min(last, index * FRAME_DURATION);
}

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

function containFrame(video, bounds) {
  const header = document.querySelector("header");
  const navCss = header ? header.getBoundingClientRect().height : 76;
  const top = navCss;
  const bottom = 20;
  const side = 20;
  const boxW = Math.max(1, bounds.width - side * 2);
  const boxH = Math.max(1, bounds.height - top - bottom);
  const scale = Math.min(boxW / video.videoWidth, boxH / video.videoHeight);
  const drawWidth = video.videoWidth * scale;
  const drawHeight = video.videoHeight * scale;
  return {
    dx: (bounds.width - drawWidth) / 2,
    dy: top + (boxH - drawHeight) / 2,
    drawWidth,
    drawHeight,
  };
}

// Baked into the footage. Cover them from each rectangle's own edges so the
// palm-rest gradient stays continuous instead of cloning a solid block.
const SPARKLE_MARKS = [
  { x: 1694 / 1920, y: 854 / 1080, w: 132 / 1920, h: 94 / 1080 },
  { x: 1808 / 1920, y: 968 / 1080, w: 64 / 1920, h: 56 / 1080 },
];

function inpaintSparkles(ctx) {
  const { width, height } = ctx.canvas;
  SPARKLE_MARKS.forEach((mark) => {
    const x0 = Math.round(mark.x * width);
    const y0 = Math.round(mark.y * height);
    const x1 = Math.round((mark.x + mark.w) * width);
    const y1 = Math.round((mark.y + mark.h) * height);
    inpaintRect(ctx, x0, y0, x1, y1);
  });
}

function inpaintRect(ctx, x0, y0, x1, y1) {
  const { width, height } = ctx.canvas;
  x0 = Math.max(1, x0);
  y0 = Math.max(1, y0);
  x1 = Math.min(width - 1, x1);
  y1 = Math.min(height - 1, y1);
  const rectW = x1 - x0;
  const rectH = y1 - y0;
  if (rectW < 2 || rectH < 2) return;

  const sx = x0 - 1;
  const sy = y0 - 1;
  const sw = x1 - sx + 1;
  const sh = y1 - sy + 1;
  const image = ctx.getImageData(sx, sy, sw, sh);
  const data = image.data;
  const stride = sw * 4;
  const at = (x, y) => {
    const index = (y - sy) * stride + (x - sx) * 4;
    return [data[index], data[index + 1], data[index + 2]];
  };

  for (let y = y0; y < y1; y += 1) {
    const v = (y + 0.5 - y0) / rectH;
    for (let x = x0; x < x1; x += 1) {
      const u = (x + 0.5 - x0) / rectW;
      const left = at(x0 - 1, y);
      const right = at(x1, y);
      const top = at(x, y0 - 1);
      const bottom = at(x, y1);
      const index = (y - sy) * stride + (x - sx) * 4;
      for (let channel = 0; channel < 3; channel += 1) {
        const horizontal = left[channel] + (right[channel] - left[channel]) * u;
        const vertical = top[channel] + (bottom[channel] - top[channel]) * v;
        data[index + channel] = Math.max(0, Math.min(255, Math.round((horizontal + vertical) * 0.5)));
      }
      data[index + 3] = 255;
    }
  }

  ctx.putImageData(image, sx, sy);
}

function luminance(r, g, b) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function averageColor(pixels) {
  let r = 0;
  let g = 0;
  let b = 0;
  for (const pixel of pixels) {
    r += pixel.r;
    g += pixel.g;
    b += pixel.b;
  }
  const count = pixels.length || 1;
  return { r: r / count, g: g / count, b: b / count };
}

function cssColor(color) {
  return `rgb(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)})`;
}

// Drop the neon rim, then average what is left. A thin cyan edge is much
// brighter than the field around it; a flat edge is kept as-is.
function withoutBrightRim(pixels) {
  if (pixels.length < 2) return pixels;
  let minL = Infinity;
  let maxL = 0;
  for (const pixel of pixels) {
    if (pixel.l < minL) minL = pixel.l;
    if (pixel.l > maxL) maxL = pixel.l;
  }
  if (maxL - minL < 28) return pixels;
  const cutoff = maxL - Math.max(16, (maxL - minL) * 0.2);
  const kept = pixels.filter((pixel) => pixel.l <= cutoff);
  if (kept.length >= pixels.length * 0.4) return kept;
  const ranked = pixels.slice().sort((a, b) => a.l - b.l);
  return ranked.slice(0, Math.max(1, Math.ceil(ranked.length * 0.7)));
}

function pixelsAlongEdge(image, outerAtStart, horizontal) {
  const { data, width, height } = image;
  const kept = [];
  const length = horizontal ? width : height;
  const depth = horizontal ? height : width;
  for (let i = 0; i < length; i += 1) {
    let brightest = 0;
    const stack = [];
    for (let d = 0; d < depth; d += 1) {
      const inward = outerAtStart ? d : depth - 1 - d;
      const index = horizontal ? (inward * width + i) * 4 : (i * width + inward) * 4;
      const pixel = {
        r: data[index],
        g: data[index + 1],
        b: data[index + 2],
      };
      pixel.l = luminance(pixel.r, pixel.g, pixel.b);
      if (stack.length === 0 || pixel.l > stack[brightest].l) brightest = stack.length;
      stack.push(pixel);
    }
    for (let s = 0; s < stack.length; s += 1) {
      if (s !== brightest) kept.push(stack[s]);
    }
  }
  return kept;
}

function sampleMarginColor(ctx) {
  const { width, height } = ctx.canvas;
  const depth = Math.min(EDGE_SAMPLE_DEPTH, Math.max(2, Math.floor(Math.min(width, height) / 8)));
  const sideHeight = Math.max(1, height - depth * 2);
  const edges = [
    pixelsAlongEdge(ctx.getImageData(0, 0, width, depth), true, true),
    pixelsAlongEdge(ctx.getImageData(0, height - depth, width, depth), false, true),
    pixelsAlongEdge(ctx.getImageData(0, depth, depth, sideHeight), true, false),
    pixelsAlongEdge(ctx.getImageData(width - depth, depth, depth, sideHeight), false, false),
  ];
  return averageColor(edges.map((pixels) => averageColor(withoutBrightRim(pixels))));
}

// Soften only the outer few pixels so the sharp frame melts into the fill.
// Corners use the smaller of the two edge fades, which stays continuous.
function fadeSeam(ctx, width, height, feather) {
  const depth = Math.min(feather, Math.floor(width / 2), Math.floor(height / 2));
  if (depth < 1) return;
  const bands = [
    { x: 0, y: 0, w: width, h: depth, side: "top" },
    { x: 0, y: height - depth, w: width, h: depth, side: "bottom" },
    { x: 0, y: 0, w: depth, h: height, side: "left" },
    { x: width - depth, y: 0, w: depth, h: height, side: "right" },
  ];
  bands.forEach((band) => {
    if (band.w < 1 || band.h < 1) return;
    const image = ctx.getImageData(band.x, band.y, band.w, band.h);
    const data = image.data;
    for (let y = 0; y < band.h; y += 1) {
      for (let x = 0; x < band.w; x += 1) {
        let dist = y;
        if (band.side === "bottom") dist = band.h - 1 - y;
        else if (band.side === "left") dist = x;
        else if (band.side === "right") dist = band.w - 1 - x;
        const t = Math.min(1, (dist + 0.5) / depth);
        const fade = t * t * (3 - 2 * t);
        const index = (y * band.w + x) * 4;
        data[index + 3] = Math.round(Math.min(data[index + 3], fade * 255));
      }
    }
    ctx.putImageData(image, band.x, band.y);
  });
}

// One flat field behind the contained frame. No corner plates and no
// stretched edge strips, so a bright rim pixel cannot step into a box.
function paintSmoothField(display, buffers, frameCtx, plateCtx, rect) {
  const { width, height } = rect;
  const x0 = Math.round(rect.dx);
  const y0 = Math.round(rect.dy);
  const x1 = Math.round(rect.dx + rect.drawWidth);
  const y1 = Math.round(rect.dy + rect.drawHeight);
  const drawWidth = Math.max(1, x1 - x0);
  const drawHeight = Math.max(1, y1 - y0);
  const feather = Math.max(2, Math.min(rect.feather, Math.floor(drawWidth / 8), Math.floor(drawHeight / 8)));
  const fill = sampleMarginColor(frameCtx);
  const color = cssColor(fill);

  display.globalCompositeOperation = "source-over";
  display.globalAlpha = 1;
  display.fillStyle = color;
  display.fillRect(0, 0, width, height);

  const scratch = buffers.plate;
  if (scratch.width !== drawWidth || scratch.height !== drawHeight) {
    scratch.width = drawWidth;
    scratch.height = drawHeight;
  }
  plateCtx.setTransform(1, 0, 0, 1, 0, 0);
  plateCtx.globalCompositeOperation = "source-over";
  plateCtx.globalAlpha = 1;
  plateCtx.imageSmoothingEnabled = true;
  plateCtx.imageSmoothingQuality = "high";
  plateCtx.clearRect(0, 0, drawWidth, drawHeight);
  plateCtx.drawImage(buffers.frame, 0, 0, drawWidth, drawHeight);
  fadeSeam(plateCtx, drawWidth, drawHeight, feather);

  display.imageSmoothingEnabled = true;
  display.imageSmoothingQuality = "high";
  display.drawImage(scratch, x0, y0);
  return color;
}

export default function FrameSequence({ onBookDemo }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const calloutRefs = useRef([]);
  const hintRef = useRef(null);
  const liveRef = useRef(null);
  const activeCalloutRef = useRef("");
  const targetTimeRef = useRef(0);
  const seekingRef = useRef(false);
  const layoutRef = useRef(() => {});
  const seekRef = useRef(() => {});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!video || !canvas || !section) return undefined;

    let cancelled = false;
    let shown = false;
    seekingRef.current = false;
    targetTimeRef.current = 0;

    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.controls = false;
    video.pause();

    const context = canvas.getContext("2d", { alpha: false });
    const paintBuffers = {
      frame: document.createElement("canvas"),
      plate: document.createElement("canvas"),
    };
    const frameCtx = paintBuffers.frame.getContext("2d", { alpha: false, willReadFrequently: true });
    const plateCtx = paintBuffers.plate.getContext("2d", { alpha: true, willReadFrequently: true });

    const layout = () => {
      if (!video.videoWidth || !video.videoHeight || !context || !frameCtx || !plateCtx) return;
      const bounds = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_CANVAS_DPR);
      const width = Math.max(1, Math.round(bounds.width * dpr));
      const height = Math.max(1, Math.round(bounds.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const frame = containFrame(video, bounds);
      video.style.left = `${frame.dx}px`;
      video.style.top = `${frame.dy}px`;
      video.style.width = `${frame.drawWidth}px`;
      video.style.height = `${frame.drawHeight}px`;

      context.globalAlpha = 1;
      try {
        if (paintBuffers.frame.width !== video.videoWidth || paintBuffers.frame.height !== video.videoHeight) {
          paintBuffers.frame.width = video.videoWidth;
          paintBuffers.frame.height = video.videoHeight;
        }
        frameCtx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        inpaintSparkles(frameCtx);
        const edgeColor = paintSmoothField(context, paintBuffers, frameCtx, plateCtx, {
          width,
          height,
          dx: frame.dx * dpr,
          dy: frame.dy * dpr,
          drawWidth: frame.drawWidth * dpr,
          drawHeight: frame.drawHeight * dpr,
          feather: Math.max(2, Math.round(4 * dpr)),
        });
        section.style.backgroundColor = edgeColor;
        video.style.opacity = "0";
      } catch {
        video.style.opacity = "1";
      }
    };

    layoutRef.current = layout;

    const pumpSeek = () => {
      if (cancelled || seekingRef.current) return;
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const target = quantizeFrame(targetTimeRef.current, duration);
      const currentFrame = Math.round(video.currentTime / FRAME_DURATION);
      const targetFrame = Math.round(target / FRAME_DURATION);
      if (currentFrame === targetFrame) return;
      seekingRef.current = true;
      try {
        video.currentTime = target;
      } catch {
        seekingRef.current = false;
      }
    };

    seekRef.current = (progress) => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const clamped = Math.min(1, Math.max(0, progress));
      targetTimeRef.current = clamped * duration;
      pumpSeek();
    };

    const reveal = () => {
      if (cancelled || shown) return;
      if (video.readyState < 2 || !video.videoWidth) return;
      shown = true;
      video.pause();
      layout();
      setError("");
      setReady(true);
    };

    const onSeeked = () => {
      seekingRef.current = false;
      layout();
      reveal();
      if (typeof video.requestVideoFrameCallback === "function") {
        video.requestVideoFrameCallback(() => {
          if (!cancelled) layout();
        });
      }
      pumpSeek();
    };

    const onError = () => {
      if (cancelled || shown) return;
      setError("The hero video could not be loaded.");
    };

    video.addEventListener("loadeddata", reveal);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);

    if (typeof video.requestVideoFrameCallback === "function") {
      video.requestVideoFrameCallback(() => reveal());
    }

    if (video.readyState >= 2) reveal();

    return () => {
      cancelled = true;
      seekingRef.current = false;
      layoutRef.current = () => {};
      seekRef.current = () => {};
      video.removeEventListener("loadeddata", reveal);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };
  }, [attempt]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!ready || !section) {
        document.documentElement.style.overflow = "hidden";
        return () => {
          document.documentElement.style.overflow = "";
        };
      }

      document.documentElement.style.overflow = "";
      const dots = [...section.querySelectorAll("[data-dot]")];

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

      const holdFirstFrame = () => {
        const video = videoRef.current;
        if (!video) return;
        video.pause();
        targetTimeRef.current = 0;
        if (video.currentTime > 0.05) video.currentTime = 0;
        updateChrome(0);
        layoutRef.current();
      };

      const setupScrub = () => {
        const proxy = { progress: 0 };
        gsap.to(proxy, {
          progress: 1,
          ease: "none",
          scrollTrigger: {
            id: "hero-video",
            trigger: section,
            start: "top top",
            end: () => `+=${window.innerHeight * HERO_SCROLL_VIEWPORTS}`,
            pin: true,
            anticipatePin: 1,
            scrub: SCRUB_SMOOTHING,
            invalidateOnRefresh: true,
            onRefresh() {
              layoutRef.current();
            },
          },
          onUpdate() {
            updateChrome(proxy.progress);
            seekRef.current(proxy.progress);
          },
        });

        updateChrome(0);
        seekRef.current(0);
        layoutRef.current();

        const onResize = () => layoutRef.current();
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
      };

      updateChrome(0);
      layoutRef.current();

      const motion = gsap.matchMedia();
      let bound = false;
      motion.add("(prefers-reduced-motion: reduce)", () => {
        bound = true;
        holdFirstFrame();
        const onResize = () => layoutRef.current();
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
      });
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        bound = true;
        return setupScrub();
      });

      let fallbackCleanup = () => {};
      if (!bound) fallbackCleanup = setupScrub() || (() => {});

      let alive = true;
      requestAnimationFrame(() => {
        if (!alive) return;
        layoutRef.current();
        ScrollTrigger.refresh();
      });

      return () => {
        alive = false;
        fallbackCleanup();
        document.documentElement.style.overflow = "";
      };
    },
    { dependencies: [ready], scope: sectionRef, revertOnUpdate: true }
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative h-dvh w-full overflow-hidden bg-[#070D19]"
      aria-label="Scroll story: from a paper NBFC desk to Kapiital Systems"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
      <video
        key={attempt}
        ref={videoRef}
        className="pointer-events-none absolute max-w-none object-contain opacity-0"
        src={heroSrc()}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        width={1920}
        height={1080}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-[#070D19]/80 to-transparent" />

      <div ref={liveRef} className="sr-only" aria-live="polite" />

      {CALLOUTS.map((callout, index) => {
        const centered = callout.side === "center";
        const opening = index === 0;
        return (
          <div
            key={callout.id}
            className={
              centered
                ? "pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6"
                : callout.side === "right"
                  ? "pointer-events-none absolute inset-x-4 bottom-4 z-[2] sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-28 sm:w-[min(20rem,32vw)] lg:right-10 xl:right-16"
                  : "pointer-events-none absolute inset-x-4 bottom-4 z-[2] sm:inset-x-auto sm:bottom-auto sm:left-6 sm:top-28 sm:w-[min(20rem,32vw)] lg:left-10 xl:left-16"
            }
          >
            <div
              ref={(node) => {
                calloutRefs.current[index] = node;
              }}
              style={opening ? { opacity: 1, visibility: "visible", transform: "translate3d(0, 0, 0)" } : undefined}
              className={`${opening ? "" : "invisible"} relative w-full will-change-[opacity,transform] ${
                centered ? "max-w-2xl pb-1 text-center sm:pb-3" : "glass-panel rounded-3xl p-5 sm:p-6"
              }`}
            >
              {centered ? (
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-[-3.5rem] h-[calc(100%+4.5rem)] w-[100vw] -translate-x-1/2 bg-gradient-to-t from-[#070D19] via-[#070D19]/75 to-transparent"
                />
              ) : null}
              <p className={`text-[11px] font-semibold uppercase tracking-[0.26em] text-[#00E5FF] ${centered ? "relative" : ""}`}>
                {callout.kicker}
              </p>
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
        className="pointer-events-none absolute bottom-8 left-1/2 z-[2] hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.34em] text-white/70">Scroll</span>
        <span className="h-12 w-px bg-gradient-to-b from-[#00E5FF] to-transparent" />
      </div>

      <div className="pointer-events-none absolute right-4 top-1/2 z-[2] hidden -translate-y-1/2 flex-col gap-3 lg:flex" aria-hidden="true">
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
              {error ? "The video could not be loaded" : "Preparing the sequence"}
            </p>
            {error ? (
              <>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{error}</p>
                <button
                  type="button"
                  className="mt-6 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#041018]"
                  onClick={() => {
                    seekingRef.current = false;
                    setError("");
                    setReady(false);
                    setAttempt((value) => value + 1);
                  }}
                >
                  Try again
                </button>
              </>
            ) : (
              <div className="relative mx-auto mt-8 h-[3px] w-40 overflow-hidden rounded-full bg-white/10">
                <div className="relative h-full w-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#00E5FF] to-[#D4AF37]">
                  <span className="loader-bar-sheen" />
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
