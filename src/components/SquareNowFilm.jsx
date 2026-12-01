import { useRef } from "react";
import { useGSAP } from "../gsap";

// Scroll seeks this film only while SquareNow is in view.
const FRAME_DURATION = 1 / 24;
const STILL_PROGRESS = 0.42;

function filmSrc() {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}products/squarenow-miniatures.mp4`;
}

function quantizeFrame(time, duration) {
  const last = Math.max(0, duration - FRAME_DURATION);
  const clamped = Math.min(last, Math.max(0, time));
  return Math.min(last, Math.round(clamped / FRAME_DURATION) * FRAME_DURATION);
}

function sectionProgress(section) {
  const top = section.getBoundingClientRect().top + window.scrollY;
  const start = top - window.innerHeight;
  const end = top + section.offsetHeight;
  const travel = end - start;
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, (window.scrollY - start) / travel));
}

export default function SquareNowFilm() {
  const rootRef = useRef(null);
  const videoRef = useRef(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const video = videoRef.current;
      const section = root?.closest("#squarenow") || root?.closest("[data-chapter]");
      if (!root || !video || !section) return;

      const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      let reduce = reduceQuery.matches;
      let raf = 0;
      let target = 0;
      let seeking = false;
      let hops = 0;
      let hopAt = -1;
      let lastFrame = -1;

      video.muted = true;
      video.pause();

      const seek = () => {
        const duration = video.duration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        if (seeking && !video.seeking) seeking = false;
        if (video.seeking || seeking) return;

        const wanted = quantizeFrame(target, duration);
        const frame = Math.round(wanted / FRAME_DURATION);
        if (frame === lastFrame) return;
        if (Math.abs(video.currentTime - wanted) < FRAME_DURATION * 0.45) {
          lastFrame = frame;
          return;
        }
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
        if (!video.seeking) {
          seeking = false;
          lastFrame = frame;
        }
      };

      const sync = () => {
        const duration = video.duration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        const progress = reduce ? STILL_PROGRESS : sectionProgress(section);
        target = progress * Math.max(0, duration - FRAME_DURATION);
        seek();
      };

      const onSeeked = () => {
        seeking = false;
        lastFrame = Math.round(quantizeFrame(video.currentTime, video.duration || 0) / FRAME_DURATION);
        seek();
      };

      const keepPaused = () => {
        if (!video.paused) video.pause();
      };

      const schedule = () => {
        if (reduce || raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          sync();
        });
      };

      const onMotion = () => {
        reduce = reduceQuery.matches;
        lastFrame = -1;
        sync();
      };

      video.addEventListener("seeked", onSeeked);
      video.addEventListener("loadedmetadata", sync);
      video.addEventListener("play", keepPaused);
      sync();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", sync);
      reduceQuery.addEventListener?.("change", onMotion);

      return () => {
        if (raf) cancelAnimationFrame(raf);
        video.removeEventListener("seeked", onSeeked);
        video.removeEventListener("loadedmetadata", sync);
        video.removeEventListener("play", keepPaused);
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", sync);
        reduceQuery.removeEventListener?.("change", onMotion);
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="squarenow-stage">
      <video
        ref={videoRef}
        className="squarenow-film-video"
        src={filmSrc()}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        width={1920}
        height={1080}
        tabIndex={-1}
        aria-hidden="true"
      />
      {/* Host for future scroll-triggered sub-cards; keep empty for now. */}
      <div className="squarenow-overlay" data-squarenow-overlay aria-hidden="true" />
    </div>
  );
}
