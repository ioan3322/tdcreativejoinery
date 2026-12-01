import type { CSSProperties, ReactNode } from "react";

export default function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <div className={`${className} reveal`} data-reveal="rise"
    style={{ "--reveal-delay": `${Math.max(0, Math.min(delay, 500))}ms` } as CSSProperties}>{children}</div>;
}
