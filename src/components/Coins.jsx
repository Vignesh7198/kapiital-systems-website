import { useRef } from "react";
import { useGSAP } from "../gsap";

// One transparent clip, drawn once per coin. The frame is the scroll position.
const FRAME_DURATION = 1 / 24;
const STILL_PROGRESS = 0.42;
const ASPECT = 1080 / 800;

const COINS = [
  { id: "a", size: 168, parallax: 0.12 },
  { id: "b", size: 220, parallax: -0.16 },
  { id: "c", size: 128, parallax: 0.09 },
  { id: "d", size: 190, parallax: -0.12 },
  { id: "e", size: 156, parallax: 0.14 },
  { id: "f", size: 140, parallax: -0.08 },
];

function coinSrc() {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}coins/gold-coin.webm`;
}

function quantizeFrame(time, duration) {
  const last = Math.max(0, duration - FRAME_DURATION);
  const clamped = Math.min(last, Math.max(0, time));
  return Math.min(last, Math.round(clamped / FRAME_DURATION) * FRAME_DURATION);
}

function pageProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / max));
}

function cssWidthFor(size) {
  const narrow = window.innerWidth < 720;
  const scaled = narrow ? size * 0.58 : size;
  const max = window.innerWidth * (narrow ? 0.34 : 0.28);
  return Math.max(narrow ? 64 : 72, Math.min(max, scaled));
}

export default function Coins() {
  const fieldRef = useRef(null);
  const canvasRefs = useRef([]);
  const videoRef = useRef(null);

  useGSAP(() => {
    const field = fieldRef.current;
    const video = videoRef.current;
    if (!field || !video) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = reduceQuery.matches;
    let raf = 0;
    let target = 0;
    let seeking = false;
    let hops = 0;
    let hopTarget = -1;
    video.muted = true;

    const draw = () => {
      if (video.readyState < 2 || !video.videoWidth) return;
      canvasRefs.current.forEach((canvas) => {
        if (!canvas) return;
        const context = canvas.getContext("2d", { alpha: true });
        if (!context) return;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
      });
    };

    const fit = () => {
      COINS.forEach((coin, index) => {
        const canvas = canvasRefs.current[index];
        if (!canvas) return;
        const cssWidth = cssWidthFor(coin.size);
        const cssHeight = cssWidth * ASPECT;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
        const nextWidth = Math.max(1, Math.round(cssWidth * dpr));
        const nextHeight = Math.max(1, Math.round(cssHeight * dpr));
        if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
          canvas.width = nextWidth;
          canvas.height = nextHeight;
        }
      });
    };

    const place = () => {
      const viewH = window.innerHeight;
      const fieldTop = field.getBoundingClientRect().top;
      COINS.forEach((coin, index) => {
        const canvas = canvasRefs.current[index];
        if (!canvas) return;
        if (reduce) {
          canvas.style.transform = "none";
          return;
        }
        const mid = fieldTop + canvas.offsetTop + canvas.offsetHeight / 2;
        const raw = (mid - viewH / 2) * coin.parallax;
        const shift = Math.max(-56, Math.min(56, raw));
        canvas.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      });
    };

    const seek = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      if (seeking && !video.seeking) seeking = false;
      if (video.seeking || seeking) return;
      const wanted = quantizeFrame(target, duration);
      if (Math.abs(video.currentTime - wanted) < FRAME_DURATION * 0.45) {
        hops = 0;
        draw();
        return;
      }
      if (hopTarget !== wanted) {
        hopTarget = wanted;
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
      if (!video.seeking) {
        seeking = false;
        draw();
      }
    };

    const sync = () => {
      const duration = video.duration;
      place();
      if (!Number.isFinite(duration) || duration <= 0) return;
      const progress = reduce ? STILL_PROGRESS : pageProgress();
      target = progress * Math.max(0, duration - FRAME_DURATION);
      seek();
    };

    const onSeeked = () => {
      seeking = false;
      draw();
      seek();
    };

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!reduce) sync();
      });
    };

    const onResize = () => {
      fit();
      sync();
    };

    const onMotion = () => {
      reduce = reduceQuery.matches;
      sync();
    };

    video.addEventListener("seeked", onSeeked);
    video.addEventListener("loadedmetadata", sync);
    fit();
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    reduceQuery.addEventListener?.("change", onMotion);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadedmetadata", sync);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      reduceQuery.removeEventListener?.("change", onMotion);
    };
  }, { scope: fieldRef });

  return (
    <div ref={fieldRef} className="coin-field" aria-hidden="true">
      {COINS.map((coin, index) => (
        <canvas
          key={coin.id}
          ref={(node) => {
            canvasRefs.current[index] = node;
          }}
          className={`coin coin-${coin.id}`}
        />
      ))}
      <video
        ref={videoRef}
        className="coin-source"
        src={coinSrc()}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        width={800}
        height={1080}
        tabIndex={-1}
      />
    </div>
  );
}
