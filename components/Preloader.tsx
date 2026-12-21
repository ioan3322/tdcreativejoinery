"use client";
import { useEffect, useState } from "react";

// Short intro on the first load only; client-side navigation keeps the layout, so it never shows again.
export default function Preloader() {
  const [visible, setVisible] = useState(true);
  useEffect(() => { const timer = setTimeout(() => setVisible(false), 1600); return () => clearTimeout(timer); }, []);
  if (!visible) return null;
  return (
    <div className="preloader" aria-hidden="true">
      <img src="/brand/td-creative-joinery.svg" alt="" width="433" height="164" />
    </div>
  );
}
