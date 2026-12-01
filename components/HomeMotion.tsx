"use client";

import { useEffect } from "react";

export default function HomeMotion() {
  useEffect(() => {
    let disposed = false;
    let revertContext: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapModule, scrollTriggerModule]) => {
      if (disposed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const gsap = gsapModule.default;
      const { ScrollTrigger } = scrollTriggerModule;
      gsap.registerPlugin(ScrollTrigger);

      const root = document.querySelector<HTMLElement>("[data-home-root]");
      if (!root) return;

      const context = gsap.context(() => {
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro.fromTo("[data-home-intro]", { autoAlpha: 0, y: 22 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.085,
          clearProps: "transform",
        });

        const hero = root.querySelector<HTMLElement>("[data-home-hero]");
        const heroMedia = root.querySelector<HTMLElement>("[data-home-hero-media]");
        if (heroMedia) {
          gsap.fromTo(heroMedia, { scale: 1.055 }, { scale: 1, duration: 1.35, ease: "power2.out", clearProps: "transform" });
        }
        if (hero && heroMedia && window.matchMedia("(min-width: 761px)").matches) {
          gsap.to(heroMedia, {
            yPercent: 4,
            ease: "none",
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.65 },
          });
        }

        const reveal = (selector: string, trigger: string, stagger = 0.1) => {
          const targets = root.querySelectorAll<HTMLElement>(selector);
          if (!targets.length) return;

          gsap.fromTo(targets, { autoAlpha: 0, y: 26 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            stagger,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: { trigger, start: "top 84%", once: true },
          });
        };

        reveal("[data-home-service]", "[data-home-services]", 0.08);
        reveal("[data-home-project]", "[data-home-selection]", 0.12);
      }, root);

      revertContext = () => context.revert();
      ScrollTrigger.refresh();
    }).catch(() => {
      // The server-rendered page remains fully visible if the optional motion chunk fails.
    });

    return () => {
      disposed = true;
      revertContext?.();
    };
  }, []);

  return null;
}
