"use client";

import { useEffect } from "react";
import { initInteractions } from "@/lib/interactions";

/** Mounts the page's scroll/reveal/pointer behaviour once the server-rendered markup is in place. */
export default function Interactions() {
  useEffect(() => initInteractions(), []);
  return null;
}
