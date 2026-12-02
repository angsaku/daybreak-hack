"use client";

import { useEffect, useRef } from "react";
import { startLandmarks } from "@/lib/landmarks";

/** Line-art strip of Indonesian landmarks, drawn live into an SVG on the client. */
export default function Landmarks() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => (host.current ? startLandmarks(host.current) : undefined), []);
  return (
    <div
      ref={host}
      className="landmarks"
      id="landmarks"
      role="img"
      aria-label="Line drawings of Indonesian landmarks drifting past: Borobudur in Magelang, Monas in Jakarta, the Sura and Buaya monument in Surabaya, a candi bentar gate in Bali, the Ampera Bridge in Palembang, and a pinisi schooner in Makassar."
    >
      <p className="lm-hint mono" aria-hidden="true">tap a landmark</p>
    </div>
  );
}
