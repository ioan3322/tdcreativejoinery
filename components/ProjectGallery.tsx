"use client";

import { useState } from "react";
import EditorialImage from "./EditorialImage";
import styles from "./ProjectGallery.module.css";

export default function ProjectGallery({ photos, title }: { photos: { path: string; url: string }[]; title: string }) {
  const [index, setIndex] = useState(0);
  const photo = photos[index];

  function move(offset: number) {
    setIndex((current) => (current + offset + photos.length) % photos.length);
  }

  return (
    <section aria-label={`Fotografii din proiectul ${title}`}>
      <div className={styles.frame}>
        <EditorialImage src={photo.url} alt={`${title}, fotografia ${index + 1}`} priority={index === 0} sizes="94vw" />
      </div>
      {photos.length > 1 && (
        <div className={styles.navigation} onKeyDown={(event) => {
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
