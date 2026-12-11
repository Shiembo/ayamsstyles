"use client";

import { useEffect, useRef } from "react";

export type NoticeState = {
  tone: "success" | "error";
  text: string;
};

export function Notice({
  notice,
  onClose,
  placement = "banner",
}: {
  notice: NoticeState | null;
  onClose?: () => void;
  placement?: "banner" | "inline";
}) {
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!notice || notice.tone === "error" || placement !== "banner") return;
    const id = window.setTimeout(() => closeRef.current?.(), 5200);
    return () => window.clearTimeout(id);
  }, [notice, placement]);

  if (!notice) return null;

  return (
    <div
      role="status"
      className={`notice ${notice.tone === "success" ? "notice-ok" : "notice-bad"} ${placement === "banner" ? "notice-banner" : ""}`}
    >
      <p className="text-sm leading-6 whitespace-pre-line">{notice.text}</p>
      {onClose ? (
        <button type="button" className="text-sm text-muted" onClick={onClose} aria-label="Close">
          Close
        </button>
      ) : null}
    </div>
  );
}
