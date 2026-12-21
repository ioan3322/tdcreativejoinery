"use client";

import { useEffect, useState, type ReactNode } from "react";
import EditorialImage from "@/components/EditorialImage";

type Slide = { src: string; alt: string };

// Home hero: background photos crossfade every 6s (CSS opacity transition); visitors can pick one from the thumbnails under the title.
export default function HeroSlideshow({ slides, styles, title, action }: { slides: Slide[]; styles: Record<string, string>; title: ReactNode; action: ReactNode }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Restarts after every change, so a picked photo gets its full 6s before the rotation continues.
    const timer = setTimeout(() => setActive((index) => (index + 1) % slides.length), 6000);
    return () => clearTimeout(timer);
  }, [active, slides.length]);

  return (
    <>
      <figure className={styles.cover}>
        {slides.map((slide, index) => (
          <div key={slide.src} className={`${styles.slide} ${index === active ? styles.slideActive : ""}`} aria-hidden={index !== active}>
            <EditorialImage src={slide.src} alt={slide.alt} sizes="100vw" priority={index === 0} />
          </div>
        ))}
      </figure>
      <div className={`container ${styles.heroInner}`}>
        <div className={styles.heroAction} data-enter>{action}</div>
        <div className={styles.heroCopy} data-enter>{title}</div>
        {slides.length > 1 && (
          <div className={styles.thumbs} role="group" aria-label="Alege poza de fundal">
            {slides.map((slide, index) => (
              <button key={slide.src} type="button" className={styles.thumb} aria-pressed={index === active}
                aria-label={`Poza ${index + 1} din ${slides.length}`} onClick={() => setActive(index)}>
                <EditorialImage src={slide.src} alt="" sizes="72px" />
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
