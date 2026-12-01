import { useRef } from "react";
import { useGSAP } from "../gsap";

// 10s, 24fps. Scroll through the page below the hero seeks this studio reel.
const FRAME_DURATION = 1 / 24;
const STILL_PROGRESS = 0.45;

function studioSrc() {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}studio/coins.mp4`;
}

function quantizeFrame(time, duration) {
  const last = Math.max(0, duration - FRAME_DURATION);
  const clamped = Math.min(last, Math.max(0, time));
  return Math.min(last, Math.round(clamped / FRAME_DURATION) * FRAME_DURATION);
}

function stageProgress(stage) {
  const top = stage.getBoundingClientRect().top + window.scrollY;
  const travel = stage.offsetHeight - window.innerHeight;
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, (window.scrollY - top) / travel));
}

export default function StudioBackdrop() {
  const rootRef = useRef(null);
  const videoRef = useRef(null);

  useGSAP(() => {
    const root = rootRef.current;
    const video = videoRef.current;
    const stage = root?.parentElement;
    if (!root || !video || !stage) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = reduceQuery.matches;
    let raf = 0;
    let target = 0;
    let seeking = false;
    let hops = 0;
    let hopAt = -1;
    video.muted = true;
    video.pause();

    const seek = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      if (seeking && !video.seeking) seeking = false;
      if (video.seeking || seeking) return;
      const wanted = quantizeFrame(target, duration);
      if (Math.abs(video.currentTime - wanted) < FRAME_DURATION * 0.45) return;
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
      const progress = reduce ? STILL_PROGRESS : stageProgress(stage);
      target = progress * Math.max(0, duration - FRAME_DURATION);
      seek();
    };

    const onSeeked = () => {
      seeking = false;
      seek();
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
      sync();
    };

    video.addEventListener("seeked", onSeeked);
    video.addEventListener("loadedmetadata", sync);
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", sync);
    reduceQuery.addEventListener?.("change", onMotion);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadedmetadata", sync);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", sync);
      reduceQuery.removeEventListener?.("change", onMotion);
    };
  }, { scope: rootRef });

  return (
    <div ref={rootRef} className="studio-backdrop" aria-hidden="true">
      <div className="studio-sticky">
        <video
          ref={videoRef}
          className="studio-video"
          src={studioSrc()}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          width={1280}
          height={720}
          tabIndex={-1}
        />
        <div className="studio-scrim" />
      </div>
    </div>
  );
}
