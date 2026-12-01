import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollTrigger, useGSAP } from "../gsap";

// 10s, 24fps, 1920×1080. Scroll seeks the film; the frame stays fully visible.
const VIDEO_FPS = 24;
const FRAME_DURATION = 1 / VIDEO_FPS;
const STORY_VIEWPORTS = 3;
const MAX_CANVAS_DPR = 1.5;
const LARGE_STAGE_PIXELS = 1280 * 720;
const STAGE = "#ECE9DF";
const QUESTION_FADE = 0.14;
const CLOSE_START = 0.84;
const CLOSE_END = 0.96;
const SIDE_FADE = 0.045;
const SIDES = [
  { start: 0, end: QUESTION_FADE, left: "Paper on every desk.", right: "Five tools. One queue." },
  { start: 0.32, end: 0.5, left: "Close the old way.", right: "Open one system." },
  { start: 0.5, end: 0.7, left: "Origination to collections.", right: "Live on one screen." },
  { start: 0.68, end: 0.84, left: "Gold, home, auto, micro.", right: "The branch and the field." },
];
// Opening-frame display, measured from the bezel. Locked while the question is up.
const SCREEN = { x: 0.498, y: 0.367, w: 0.42 };
// Cream beside the laptop. Side copy is nudged ~2% of the film inward
// and may run up to the floating icons and the phone. Lines that cannot fit are hidden.
const SIDE_CREAM = { left: 0.23, right: 0.78 };
const SIDE_NUDGE = 0.02;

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
  if (progress >= end) return 0;
  // The opening beat is already on screen at rest. Later beats still fade in.
  if (start > 0 && progress <= start) return 0;
  if (progress < start) return 0;
  if (start > 0 && progress < start + SIDE_FADE) return (progress - start) / SIDE_FADE;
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

function canvasDpr(cssWidth, cssHeight) {
  const cap = cssWidth * cssHeight >= LARGE_STAGE_PIXELS ? 1 : MAX_CANVAS_DPR;
  return Math.min(window.devicePixelRatio || 1, cap);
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

function paintMarks(image, fitted, width, height) {
  const { data } = image;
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
    const patch = { data: new Uint8ClampedArray(w * h * 4) };
    for (let row = 0; row < h; row += 1) {
      const from = ((y + row) * width + x) * 4;
      patch.data.set(data.subarray(from, from + w * 4), row * w * 4);
    }
    inpaintMark(
      patch,
      w,
      h,
      { x: rect.x - x, y: rect.y - y, w: rect.w, h: rect.h }
    );
    for (let row = 0; row < h; row += 1) {
      const to = ((y + row) * width + x) * 4;
      data.set(patch.data.subarray(row * w * 4, (row + 1) * w * 4), to);
    }
  });
}

const PAPER_R = 0xec;
const PAPER_G = 0xe9;
const PAPER_B = 0xdf;
const FIELD_STEP = 4;

// The film's cream is a lighter matte than the page. Only the field that touches
// the frame edge is recolored, so the laptop, screen, and figures stay put.
function isPaperField(r, g, b) {
  const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
  const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
  const chroma = max - min;
  if (chroma > 20) return false;
  const mean = (r + g + b) / 3;
  if (mean < 216 || mean > 250) return false;
  if (b > r + 2 || b > g + 6) return false;
  if (mean > 246 && chroma < 10) return false;
  return true;
}

function flattenPaperField(image, width, height) {
  const { data } = image;
  const mw = Math.ceil(width / FIELD_STEP);
  const mh = Math.ceil(height / FIELD_STEP);
  const cells = mw * mh;
  const mask = new Uint8Array(cells);
  for (let my = 0; my < mh; my += 1) {
    const y = Math.min(height - 1, my * FIELD_STEP + 2);
    const row = y * width;
    for (let mx = 0; mx < mw; mx += 1) {
      const x = Math.min(width - 1, mx * FIELD_STEP + 2);
      const i = (row + x) * 4;
      if (isPaperField(data[i], data[i + 1], data[i + 2])) mask[my * mw + mx] = 1;
    }
  }

  const seen = new Uint8Array(cells);
  const stack = new Int32Array(cells);
  let top = 0;
  const seed = (mx, my) => {
    if (mx < 0 || my < 0 || mx >= mw || my >= mh) return;
    const k = my * mw + mx;
    if (!mask[k] || seen[k]) return;
    seen[k] = 1;
    stack[top] = k;
    top += 1;
  };
  for (let mx = 0; mx < mw; mx += 1) {
    seed(mx, 0);
    seed(mx, mh - 1);
  }
  for (let my = 1; my < mh - 1; my += 1) {
    seed(0, my);
    seed(mw - 1, my);
  }
  while (top > 0) {
    top -= 1;
    const k = stack[top];
    const mx = k % mw;
    const my = (k - mx) / mw;
    seed(mx - 1, my);
    seed(mx + 1, my);
    seed(mx, my - 1);
    seed(mx, my + 1);
  }

  const field = new Uint8Array(cells);
  for (let my = 0; my < mh; my += 1) {
    for (let mx = 0; mx < mw; mx += 1) {
      const k = my * mw + mx;
      if (
        seen[k] ||
        (mx > 0 && seen[k - 1]) ||
        (mx + 1 < mw && seen[k + 1]) ||
        (my > 0 && seen[k - mw]) ||
        (my + 1 < mh && seen[k + mw])
      ) {
        field[k] = 1;
      }
    }
  }

  const pixels = new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
  const paper = (255 << 24) | (PAPER_B << 16) | (PAPER_G << 8) | PAPER_R;
  const runs = new Int32Array(mw * 2);

  for (let my = 0; my < mh; my += 1) {
    let count = 0;
    let mx = 0;
    const cellRow = my * mw;
    while (mx < mw) {
      while (mx < mw && !field[cellRow + mx]) mx += 1;
      if (mx >= mw) break;
      const x0 = mx * FIELD_STEP;
      while (mx < mw && field[cellRow + mx]) mx += 1;
      runs[count] = x0;
      runs[count + 1] = Math.min(width, mx * FIELD_STEP);
      count += 2;
    }
    if (!count) continue;
    const y0 = my * FIELD_STEP;
    const y1 = Math.min(height, y0 + FIELD_STEP);
    for (let y = y0; y < y1; y += 1) {
      const row = y * width;
      for (let run = 0; run < count; run += 2) {
        const x1 = runs[run + 1];
        for (let x = runs[run]; x < x1; x += 1) {
          const px = pixels[row + x];
          const r = px & 255;
          const g = (px >>> 8) & 255;
          const b = (px >>> 16) & 255;
          let max = r > g ? r : g;
          if (b > max) max = b;
          let min = r < g ? r : g;
          if (b < min) min = b;
          const chroma = max - min;
          if (chroma > 20) continue;
          const sum = r + g + b;
          if (sum < 648 || sum > 750) continue;
          if (b > r + 2 || b > g + 6) continue;
          if (sum > 738 && chroma < 10) continue;
          pixels[row + x] = paper;
        }
      }
    }
  }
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
    let paintedKey = "";
    let placedKey = "";
    let paintGeneration = 0;
    let paintTimer = 0;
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

    const placeOverlays = () => {
      const placeKey = `${stage.clientWidth}x${stage.clientHeight}@${video.videoWidth || 0}x${video.videoHeight || 0}`;
      if (placeKey === placedKey) return;
      placedKey = placeKey;

      const placeOnScreen = (node) => {
        if (!node || !video.videoWidth) return;
        const box = stage.getBoundingClientRect();
        const placed = containBox(video.videoWidth, video.videoHeight, box.width, box.height);
        node.style.left = `${placed.dx + SCREEN.x * placed.drawWidth}px`;
        node.style.top = `${placed.dy + SCREEN.y * placed.drawHeight}px`;
        node.style.maxWidth = `${Math.round(SCREEN.w * placed.drawWidth)}px`;
      };
      placeOnScreen(questionRef.current);

      // Captions stay on one stage line. The film can move; this Y does not.
      const captionY = stage.clientHeight * 0.46;
      const gap = 8;
      let frameWidth = stage.clientWidth;
      let safeLeft = stage.clientWidth * SIDE_CREAM.left;
      let safeRight = stage.clientWidth * SIDE_CREAM.right;
      if (video.videoWidth) {
        const placed = containBox(video.videoWidth, video.videoHeight, stage.clientWidth, stage.clientHeight);
        frameWidth = placed.drawWidth;
        safeLeft = placed.dx + placed.drawWidth * SIDE_CREAM.left;
        safeRight = placed.dx + placed.drawWidth * SIDE_CREAM.right;
      }
      const inset = Math.round(20 + frameWidth * SIDE_NUDGE);
      const placeLine = (node, align) => {
        if (!node) return;
        node.style.top = `${captionY}px`;
        node.style.width = "max-content";
        node.style.maxWidth = "none";
        node.style.visibility = "visible";
        const needed = node.scrollWidth;
        if (align === "left") {
          node.style.left = `${inset}px`;
          node.style.right = "auto";
          node.style.visibility = inset + needed <= safeLeft - gap ? "visible" : "hidden";
          return;
        }
        node.style.left = "auto";
        node.style.right = `${inset}px`;
        const room = stage.clientWidth - inset - needed;
        node.style.visibility = room >= safeRight + gap ? "visible" : "hidden";
      };
      const sides = sidesRef.current;
      if (sides) {
        sides.querySelectorAll(".story-side-left").forEach((node) => placeLine(node, "left"));
        sides.querySelectorAll(".story-side-right").forEach((node) => placeLine(node, "right"));
      }
      const close = closeRef.current;
      if (close) {
        placeLine(close.querySelector(".story-close-top"), "left");
        placeLine(close.querySelector(".story-close-bottom"), "right");
      }
    };

    const layout = () => {
      if (!context) return;
      const bounds = stage.getBoundingClientRect();
      const dpr = canvasDpr(bounds.width, bounds.height);
      let width = Math.max(1, Math.round(bounds.width * dpr));
      let height = Math.max(1, Math.round(bounds.height * dpr));
      const resized = canvas.width < 2 || canvas.height < 2 || Math.abs(canvas.width - width) > 2 || Math.abs(canvas.height - height) > 2;
      if (resized) {
        canvas.width = width;
        canvas.height = height;
      } else {
        width = canvas.width;
        height = canvas.height;
      }

      const canDraw = Boolean(video.videoWidth && video.videoHeight);
      const frame = Number.isFinite(video.currentTime) ? Math.round(video.currentTime / FRAME_DURATION) : -1;
      const paintKey = canDraw ? `${width}x${height}:${frame}` : "";
      if (!resized && paintKey && paintKey === paintedKey) {
        placeOverlays();
        return;
      }

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "low";
      context.fillStyle = STAGE;
      context.fillRect(0, 0, width, height);

      if (!canDraw) {
        placeOverlays();
        return;
      }

      const fitted = containBox(video.videoWidth, video.videoHeight, width, height);
      context.drawImage(video, fitted.dx, fitted.dy, fitted.drawWidth, fitted.drawHeight);
      const bitmap = context.getImageData(0, 0, width, height);
      paintMarks(bitmap, fitted, width, height);
      flattenPaperField(bitmap, width, height);
      context.putImageData(bitmap, 0, 0);
      paintedKey = paintKey;
      placeOverlays();
    };

    layoutRef.current = layout;
    layout();
    const observer = new ResizeObserver(() => layout());
    observer.observe(stage);
    document.fonts?.ready?.then(() => {
      if (cancelled) return;
      placedKey = "";
      placeOverlays();
    });

    const frameOf = (time) => Math.round((time || 0) / FRAME_DURATION);

    const latestFrame = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return null;
      return frameOf(quantizeFrame(targetTimeRef.current, duration));
    };

    // Frame last handed to the video. A matching in-flight seek is left alone;
    // a newer progress replaces it so a late seek cannot paint a frame the
    // scrollbar has already left.
    let requestedFrame = -1;
    const pumpSeek = () => {
      if (cancelled) return;
      const wanted = latestFrame();
      if (wanted === null) return;
      if (frameOf(video.currentTime) === wanted) {
        seekingRef.current = false;
        requestedFrame = wanted;
        return;
      }
      if (seekingRef.current && requestedFrame === wanted) return;
      requestedFrame = wanted;
      paintGeneration += 1;
      window.clearTimeout(paintTimer);
      seekingRef.current = true;
      try {
        video.currentTime = quantizeFrame(targetTimeRef.current, video.duration);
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
      paintedKey = "";
      const paintPresented = () => {
        if (!cancelled) layout();
      };
      if (typeof video.requestVideoFrameCallback === "function") {
        video.requestVideoFrameCallback(paintPresented);
      } else {
        paintPresented();
      }
      setError("");
      setReady(true);
    };

    const onSeeked = () => {
      video.pause();
      reveal();
      const wanted = latestFrame();
      if (wanted === null || frameOf(video.currentTime) !== wanted) {
        seekingRef.current = false;
        pumpSeek();
        return;
      }
      seekingRef.current = false;
      const generation = ++paintGeneration;
      const draw = () => {
        if (cancelled || generation !== paintGeneration || seekingRef.current) return;
        if (frameOf(video.currentTime) !== latestFrame()) {
          pumpSeek();
          return;
        }
        window.clearTimeout(paintTimer);
        layout();
      };
      if (typeof video.requestVideoFrameCallback === "function") {
        video.requestVideoFrameCallback(() => draw());
        window.clearTimeout(paintTimer);
        paintTimer = window.setTimeout(draw, 90);
      } else {
        draw();
      }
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
      paintGeneration += 1;
      window.clearTimeout(paintTimer);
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
        if (sidesRef.current) {
          SIDES.forEach((beat, index) => {
            const node = sidesRef.current.children[index];
            if (node) gsap.set(node, { autoAlpha: sideOpacity(0, beat.start, beat.end) });
          });
        }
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
            scrub: true,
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
        if (sidesRef.current) {
          SIDES.forEach((beat, index) => {
            const node = sidesRef.current.children[index];
            if (node) gsap.set(node, { autoAlpha: sideOpacity(0, beat.start, beat.end) });
          });
        }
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
        <div ref={closeRef} className="story-close" aria-hidden="true">
          <p className="story-close-line story-close-top">WE HAVE IT</p>
          <p className="story-close-line story-close-bottom">COVERED</p>
        </div>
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
