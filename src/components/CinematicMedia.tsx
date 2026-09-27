"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { sceneVideos, type SceneName } from "@/data/media";

export function CinematicMedia({ scene, priority = false, paused = false, loop = true, onReady }: {
  scene: SceneName; priority?: boolean; paused?: boolean; loop?: boolean; onReady?: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const src = sceneVideos[scene];
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let visible = false;
    const update = () => setEnabled(visible && !media.matches && !connection?.saveData && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { threshold: .15 });
    if (root.current) observer.observe(root.current);
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); media.removeEventListener("change", update); document.removeEventListener("visibilitychange", update); };
  }, []);
  useEffect(() => {
    if (!video.current) return;
    if (enabled && !paused) video.current.play().catch(() => setPlaying(false));
    else video.current.pause();
  }, [enabled, paused, src]);
  return <div ref={root} className="cinematic-media" aria-hidden="true">
    <Image src={`/media/${scene}.webp`} alt="" fill sizes="(max-width: 820px) 100vw, 70vw" priority={priority} unoptimized onLoad={onReady} onError={onReady} />
    {src && !failed && enabled ? <video ref={video} src={src} poster={`/media/${scene}.webp`} muted playsInline loop={loop} preload="none"
      onPlaying={() => setPlaying(true)} onError={() => { setFailed(true); setPlaying(false); }}
      style={{ opacity: playing ? 1 : 0 }} /> : null}
  </div>;
}
