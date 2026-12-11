"use client";

import { useEffect } from "react";

export function ThemeBoot() {
  useEffect(() => {
    try {
      const stored = localStorage.getItem("ayams-theme");
      const dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", dark);
    } catch {
      // Private browsing can block storage. The page stays in the light theme.
    }
  }, []);

  return null;
}
