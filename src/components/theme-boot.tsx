"use client";

import { useEffect } from "react";

export function ThemeBoot() {
  useEffect(() => {
    try {
      const dark = localStorage.getItem("ayams-theme") === "dark";
      document.documentElement.classList.toggle("dark", dark);
    } catch {
      // Private browsing can block storage. The page stays in the light theme.
    }
  }, []);

  return null;
}
