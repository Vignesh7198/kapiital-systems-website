import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollTrigger, useGSAP } from "../gsap";

// 10s, 24fps, 1920×1080. Scroll seeks the film; the frame stays fully visible.
const VIDEO_FPS = 24;
const FRAME_DURATION = 1 / VIDEO_FPS;
const STORY_VIEWPORTS = 4;
const SCRUB_SMOOTHING = 0.18;
const MAX_CANVAS_DPR = 1.5;
const STAGE = "#ECE9DF";
const QUESTION_FADE = 0.14;
const CLOSE_START = 0.84;
const CLOSE_END = 0.96;
const SIDE_FADE = 0.045;
const SIDES = [
  { start: 0.16, end: 0.34, left: "Paper on every desk.", right: "Five tools. One queue." },
  { start: 0.32, end: 0.5, left: "Close the old way.", right: "Open one system." },
  { start: 0.5, end: 0.7, left: "Origination to collections.", right: "Live on one screen." },
  { start: 0.68, end: 0.84, left: "Gold, home, auto, micro.", right: "The branch and the field." },
];
// Opening-frame display, measured from the bezel. Locked while the question is up.
const SCREEN = { x: 0.498, y: 0.367, w: 0.42 };
// Cream gutters on the chaos frame, inside the laptop bezel. Side lines stay in this band.
const SIDE_CREAM = { left: 0.18, right: 0.81 };

// Gemini sparkles in the lower right. Boxes include the glow, still on the cream field.
const MARKS = [
  { x: 1670 / 1920, y: 836 / 1080, w: 172 / 1920, h: 128 / 1080 },
  { x: 1784 / 1920, y: 948 / 1080, w: 104 / 1920, h: 88 / 1080 },
];

function questionOpacity(progress) {
  if (progress <= 0) return 1;
  if (progress >= QUESTION_FADE) return 0;
  return 1 - progress / QUESTION_FADE;
}

function closeOpacity(progress) {
  if (progress <= CLOSE_START) return 0;
  if (progress >= CLOSE_END) return 1;
  return (progress - CLOSE_START) / (CLOSE_END - CLOSE_START);
}

function sideOpacity(progress, start, end) {
  if (progress <= start || progress >= end) return 0;
  if (progress < start + SIDE_FADE) return (progress - start) / SIDE_FADE;
  if (progress > end - SIDE_FADE) return (end - progress) / SIDE_FADE;
  return 1;
}

function heroSrc() {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}hero/laptop-smooth.mp4`;
}

function quantizeFrame(time, duration) {
  const last = Math.max(0, duration - FRAME_DURATION);
  const clamped = Math.min(last, Math.max(0, time));
  const index = Math.round(clamped / FRAME_DURATION);
  return Math.min(last, index * FRAME_DURATION);
}

function containBox(videoWidth, videoHeight, boxWidth, boxHeight) {
  const scale = Math.min(boxWidth / videoWidth, boxHeight / videoHeight);
  const drawWidth = videoWidth * scale;
  const drawHeight = videoHeight * scale;
  return {
    dx: (boxWidth - drawWidth) / 2,
    dy: (boxHeight - drawHeight) / 2,
    drawWidth,
    drawHeight,
  };
}

function mixChannel(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function inpaintMark(image, width, height, rect) {
  const x0 = Math.max(2, Math.round(rect.x));
  const y0 = Math.max(2, Math.round(rect.y));
  const x1 = Math.min(width - 3, Math.round(rect.x + rect.w));
  const y1 = Math.min(height - 3, Math.round(rect.y + rect.h));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 4 || h < 4) return;

  const { data } = image;
  const sample = (x, y) => {
    const cx = Math.max(0, Math.min(width - 1, x));
    const cy = Math.max(0, Math.min(height - 1, y));
    const i = (cy * width + cx) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };

  const top = new Array(w);
  const bottom = new Array(w);
  const left = new Array(h);
  const right = new Array(h);
  for (let i = 0; i < w; i += 1) {
    top[i] = sample(x0 + i, y0 - 3);
    bottom[i] = sample(x0 + i, y0 + h + 2);
  }
  for (let j = 0; j < h; j += 1) {
    left[j] = sample(x0 - 3, y0 + j);
    right[j] = sample(x0 + w + 2, y0 + j);
  }

  const feather = 4;
  for (let j = 0; j < h; j += 1) {
    const v = j / (h - 1);
    const edgeY = Math.min(j, h - 1 - j);
    for (let i = 0; i < w; i += 1) {
      const u = i / (w - 1);
      const horizontal = mixChannel(left[j], right[j], u);
      const vertical = mixChannel(top[i], bottom[i], v);
      const nearX = 1 - Math.min(u, 1 - u) * 2;
      const nearY = 1 - Math.min(v, 1 - v) * 2;
      const weightX = nearX + 0.2;
      const weightY = nearY + 0.2;
      const color = mixChannel(horizontal, vertical, weightY / (weightX + weightY));
      const edge = Math.min(Math.min(i, w - 1 - i), edgeY);
      const cover = edge >= feather ? 1 : edge / feather;
      const offset = ((y0 + j) * width + (x0 + i)) * 4;
      data[offset] = Math.round(data[offset] * (1 - cover) + color[0] * cover);
      data[offset + 1] = Math.round(data[offset + 1] * (1 - cover) + color[1] * cover);
      data[offset + 2] = Math.round(data[offset + 2] * (1 - cover) + color[2] * cover);
    }
  }
}

function paintMarks(context, fitted, width, height) {
  MARKS.forEach((mark) => {
    const rect = {
      x: fitted.dx + mark.x * fitted.drawWidth,
      y: fitted.dy + mark.y * fitted.drawHeight,
      w: mark.w * fitted.drawWidth,
      h: mark.h * fitted.drawHeight,
    };
    const pad = 6;
    const x = Math.max(0, Math.floor(rect.x) - pad);
    const y = Math.max(0, Math.floor(rect.y) - pad);
    const w = Math.min(width - x, Math.ceil(rect.w) + pad * 2);
    const h = Math.min(height - y, Math.ceil(rect.h) + pad * 2);
    if (w < 4 || h < 4) return;
    const image = context.getImageData(x, y, w, h);
    inpaintMark(
      image,
      w,
      h,
      { x: rect.x - x, y: rect.y - y, w: rect.w, h: rect.h }
    );
    context.putImageData(image, x, y);
  });
}

function softenEdges(context, fitted, width, height) {
  const gutterX = Math.min(fitted.dx, width - (fitted.dx + fitted.drawWidth));
  const gutterY = Math.min(fitted.dy, height - (fitted.dy + fitted.drawHeight));
  if (gutterX < 2 && gutterY < 2) return;
  const band = Math.max(24, Math.round(Math.min(width, height) * 0.04));
  context.save();
  if (gutterY >= 2) {
    const top = context.createLinearGradient(0, fitted.dy, 0, fitted.dy + band);
    top.addColorStop(0, STAGE);
    top.addColorStop(1, "rgba(236,233,223,0)");
    context.fillStyle = top;
    context.fillRect(0, fitted.dy, width, band);
    const bottomEdge = fitted.dy + fitted.drawHeight;
    const bottom = context.createLinearGradient(0, bottomEdge - band, 0, bottomEdge);
    bottom.addColorStop(0, "rgba(236,233,223,0)");
    bottom.addColorStop(1, STAGE);
    context.fillStyle = bottom;
    context.fillRect(0, bottomEdge - band, width, band + gutterY + 2);
  }
  if (gutterX >= 2) {
    const left = context.createLinearGradient(fitted.dx, 0, fitted.dx + band, 0);
    left.addColorStop(0, STAGE);
    left.addColorStop(1, "rgba(236,233,223,0)");
    context.fillStyle = left;
    context.fillRect(fitted.dx, 0, band, height);
    const rightEdge = fitted.dx + fitted.drawWidth;
    const right = context.createLinearGradient(rightEdge - band, 0, rightEdge, 0);
    right.addColorStop(0, "rgba(236,233,223,0)");
    right.addColorStop(1, STAGE);
    context.fillStyle = right;
    context.fillRect(rightEdge - band, 0, band + gutterX + 2, height);
  }
  context.restore();
}

export default function Story() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const questionRef = useRef(null);
  const closeRef = useRef(null);
  const sidesRef = useRef(null);
  const layoutRef = useRef(() => {});
  const seekRef = useRef(() => {});
  const seekingRef = useRef(false);
  const targetTimeRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!video || !canvas || !stage) return undefined;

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

    const context = canvas.getContext("2d", { alpha: false, willReadFrequently: true });

    const layout = () => {
      if (!context) return;
      const bounds = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_CANVAS_DPR);
      const width = Math.max(1, Math.round(bounds.width * dpr));
      const height = Math.max(1, Math.round(bounds.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.fillStyle = STAGE;
      context.fillRect(0, 0, width, height);

      if (!video.videoWidth || !video.videoHeight) return;

      const fitted = containBox(video.videoWidth, video.videoHeight, width, height);
      context.drawImage(video, fitted.dx, fitted.dy, fitted.drawWidth, fitted.drawHeight);
      paintMarks(context, fitted, width, height);
      softenEdges(context, fitted, width, height);

      const placeOnScreen = (node) => {
        if (!node || !video.videoWidth) return;
        const box = stage.getBoundingClientRect();
        const placed = containBox(video.videoWidth, video.videoHeight, box.width, box.height);
        node.style.left = `${placed.dx + SCREEN.x * placed.drawWidth}px`;
        node.style.top = `${placed.dy + SCREEN.y * placed.drawHeight}px`;
        node.style.maxWidth = `${Math.round(SCREEN.w * placed.drawWidth)}px`;
      };
      placeOnScreen(questionRef.current);

      const close = closeRef.current;
      if (close) {
        const box = stage.getBoundingClientRect();
        const header = document.querySelector("header nav");
        const brand = header?.querySelector("a");
        const talk = header?.querySelector("button");
        if (header && brand && talk) {
          const headerBox = header.getBoundingClientRect();
          const brandBox = brand.getBoundingClientRect();
          const talkBox = talk.getBoundingClientRect();
          const mid = headerBox.top + headerBox.height / 2 - box.top;
          const gap = 28;
          const room = Math.max(80, talkBox.left - brandBox.right - gap * 3);
          const topLine = close.querySelector(".story-close-top");
          const bottomLine = close.querySelector(".story-close-bottom");
          if (topLine) {
            topLine.style.top = `${mid}px`;
            topLine.style.right = "auto";
            topLine.style.left = `${Math.max(0, brandBox.right - box.left + gap)}px`;
            topLine.style.maxWidth = `${room}px`;
          }
          if (bottomLine) {
            bottomLine.style.top = `${mid}px`;
            bottomLine.style.left = "auto";
            bottomLine.style.right = `${Math.max(0, box.right - talkBox.left + gap)}px`;
            bottomLine.style.maxWidth = `${room}px`;
          }
        }
      }

      const sides = sidesRef.current;
      if (sides && video.videoWidth) {
        const box = stage.getBoundingClientRect();
        const placed = containBox(video.videoWidth, video.videoHeight, box.width, box.height);
        const top = placed.dy + placed.drawHeight * 0.34;
        const inset = 20;
        const left = Math.max(inset, placed.dx + inset);
        const leftLimit = placed.dx + placed.drawWidth * SIDE_CREAM.left;
        const rightLimit = placed.dx + placed.drawWidth * SIDE_CREAM.right;
        const leftWidth = Math.max(96, Math.floor(leftLimit - left - 10));
        const rightEdge = Math.min(box.width - inset, placed.dx + placed.drawWidth - inset);
        const rightWidth = Math.max(96, Math.floor(rightEdge - rightLimit - 10));
        const rightLeft = Math.max(rightLimit + 10, rightEdge - rightWidth);
        sides.querySelectorAll(".story-side-left").forEach((node) => {
          node.style.left = `${left}px`;
          node.style.top = `${top}px`;
          node.style.width = `${leftWidth}px`;
        });
        sides.querySelectorAll(".story-side-right").forEach((node) => {
          node.style.left = `${Math.min(rightLeft, box.width - inset - rightWidth)}px`;
          node.style.top = `${top}px`;
          node.style.width = `${rightWidth}px`;
        });
      }
    };

    layoutRef.current = layout;
    layout();
    const observer = new ResizeObserver(() => layout());
    observer.observe(stage);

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
      const lastFrame = Math.max(0, duration - FRAME_DURATION);
      targetTimeRef.current = clamped * lastFrame;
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
      video.pause();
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
      setError("The film could not be loaded.");
    };

    video.addEventListener("loadeddata", reveal);
    video.addEventListener("canplay", reveal);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);

    if (video.readyState >= 2) reveal();

    return () => {
      cancelled = true;
      observer.disconnect();
      seekingRef.current = false;
      layoutRef.current = () => {};
      seekRef.current = () => {};
      video.removeEventListener("loadeddata", reveal);
      video.removeEventListener("canplay", reveal);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };
  }, [attempt]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!ready || !section) return undefined;

      const holdStill = () => {
        section.dataset.motion = "reduce";
        const video = videoRef.current;
        if (video) {
          video.pause();
          targetTimeRef.current = 0;
          if (video.currentTime > 0.05) video.currentTime = 0;
        }
        layoutRef.current();
        if (questionRef.current) gsap.set(questionRef.current, { autoAlpha: 1 });
        if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
        if (sidesRef.current) gsap.set(sidesRef.current.children, { autoAlpha: 0 });
        const onResize = () => layoutRef.current();
        window.addEventListener("resize", onResize);
        return () => {
          delete section.dataset.motion;
          window.removeEventListener("resize", onResize);
        };
      };

      const setupScrub = () => {
        delete section.dataset.motion;
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            id: "laptop-film",
            trigger: section,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * STORY_VIEWPORTS)}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: SCRUB_SMOOTHING,
            invalidateOnRefresh: true,
            onRefresh() {
              layoutRef.current();
            },
            onLeave() {
              if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
            },
            onLeaveBack() {
              if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
            },
          },
          onUpdate() {
            const progress = timeline.progress();
            seekRef.current(progress);
            if (questionRef.current) gsap.set(questionRef.current, { autoAlpha: questionOpacity(progress) });
            if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: closeOpacity(progress) });
            if (sidesRef.current) {
              SIDES.forEach((beat, index) => {
                const node = sidesRef.current.children[index];
                if (node) gsap.set(node, { autoAlpha: sideOpacity(progress, beat.start, beat.end) });
              });
            }
          },
        });

        timeline.to({}, { duration: 1 }, 0);
        seekRef.current(0);
        if (questionRef.current) gsap.set(questionRef.current, { autoAlpha: 1 });
        if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
        if (sidesRef.current) gsap.set(sidesRef.current.children, { autoAlpha: 0 });
        layoutRef.current();
        return () => {};
      };

      const motion = gsap.matchMedia();
      let bound = false;
      motion.add("(prefers-reduced-motion: reduce)", () => {
        bound = true;
        return holdStill();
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
        motion.revert();
      };
    },
    { dependencies: [ready], scope: sectionRef, revertOnUpdate: true }
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className="story relative h-dvh overflow-hidden bg-paper"
      aria-label="Kapiital Systems"
    >
      <div ref={stageRef} className="story-stage absolute inset-0">
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
        <p ref={questionRef} className="story-question">
          DIFFICULT LOAN MANAGEMENT?
        </p>
        {createPortal(
          <div ref={closeRef} className="story-close" aria-hidden="true">
            <p className="story-close-line story-close-top">WE HAVE IT</p>
            <p className="story-close-line story-close-bottom">COVERED</p>
          </div>,
          document.body
        )}
        <div ref={sidesRef} className="story-sides" aria-hidden="true">
          {SIDES.map((beat) => (
            <div key={beat.left} className="story-beat">
              <p className="story-side story-side-left">{beat.left}</p>
              <p className="story-side story-side-right">{beat.right}</p>
            </div>
          ))}
        </div>
        <video
          key={attempt}
          ref={videoRef}
          className="pointer-events-none absolute h-px w-px opacity-0"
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
      </div>

      {createPortal(
        <div
          className={`loader fixed inset-0 z-[80] flex items-center justify-center bg-paper ${ready && !error ? "loader-hide" : ""}`}
          role="status"
          aria-live="polite"
          aria-hidden={ready && !error}
        >
          <div className="w-[min(22rem,calc(100%-3rem))] text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-tide">Kapiital Systems</p>
            {error ? (
              <>
                <p className="mt-3 text-lg font-medium tracking-tight text-ink">The film could not be loaded</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{error}</p>
                <button
                  type="button"
                  className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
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
              <p className="mt-3 text-lg font-medium tracking-tight text-ink">Opening</p>
            )}
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
