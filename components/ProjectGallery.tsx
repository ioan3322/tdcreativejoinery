"use client";

import { useEffect, useRef, useState } from "react";
import EditorialImage from "./EditorialImage";
import styles from "./ProjectGallery.module.css";

export default function ProjectGallery({ photos, title }: { photos: { path: string; url: string }[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const gallery = useRef<HTMLElement>(null);
  const photo = photos[index];

  function move(offset: number) {
    setIndex((current) => (current + offset + photos.length) % photos.length);
  }

  function openFullscreen() {
    setFullscreen(true);
    // iPhone Safari has no element fullscreen; the fixed overlay alone covers that case.
    gallery.current?.requestFullscreen?.().catch(() => {});
  }

  function closeFullscreen() {
    setFullscreen(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFullscreen();
      else if (event.key === "ArrowLeft" || event.key === "ArrowRight") move(event.key === "ArrowLeft" ? -1 : 1);
    };
    const onExit = () => { if (!document.fullscreenElement) setFullscreen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onExit);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onExit);
      document.body.style.overflow = "";
    };
  });

  return (
    <section ref={gallery} className={fullscreen ? styles.fullscreen : undefined} aria-label={`Fotografii din proiectul ${title}`}>
      <div className={styles.frame}>
        <EditorialImage src={photo.url} alt={`${title}, fotografia ${index + 1}`} priority={index === 0}
          sizes={fullscreen ? "100vw" : "94vw"} />
        <button type="button" className={styles.expand} onClick={fullscreen ? closeFullscreen : openFullscreen}
          aria-label={fullscreen ? "Închide ecranul complet" : "Vezi pe tot ecranul"}>
          {fullscreen ? "✕ Închide" : "⤢ Ecran complet"}
        </button>
      </div>
      {photos.length > 1 && (
        <div className={styles.navigation} onKeyDown={(event) => {
          if (fullscreen) return; // handled by the document listener
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}>
          <div className={styles.controls}>
            <button type="button" onClick={() => move(-1)}>← Anterioară</button>
            <p aria-live="polite" aria-label="Fotografia curentă">{index + 1} / {photos.length}</p>
            <button type="button" onClick={() => move(1)}>Următoare →</button>
          </div>
          <ul className={styles.thumbnails} aria-label="Alege fotografia">
            {photos.map((item, position) => (
              <li key={item.path}>
                <button type="button" aria-label={`Fotografia ${position + 1}`} aria-pressed={position === index}
                  onClick={() => setIndex(position)}>
                  <EditorialImage src={item.url} alt="" sizes="100px" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
