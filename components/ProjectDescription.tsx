"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./ProjectDescription.module.css";

export default function ProjectDescription({ text }: { text: string }) {
  const id = useId();
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = paragraph.current;
    if (!element) return;

    function measure() {
      if (!element) return;
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
      setOverflows(element.scrollHeight > 10 * lineHeight + 1);
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text]);

  return (
    <section className={styles.section} aria-labelledby={`${id}-heading`}>
      <p className={styles.text} id={id} ref={paragraph} data-expanded={expanded}>{text}</p>
      {overflows && (
        <button type="button" className="btn" aria-expanded={expanded} aria-controls={id}
          onClick={() => setExpanded(!expanded)}>
          {expanded ? "Afișează mai puțin" : "Afișează mai mult"}
        </button>
      )}
    </section>
  );
}
