"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Notice, type NoticeState } from "@/components/notice";

export function LoginForm() {
  const router = useRouter();
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setNotice(null);
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    setPending(false);
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setNotice({ tone: "error", text: body?.error || "Those details are not recognised." });
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-sm gap-4">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        Email
        <input name="email" type="email" required autoComplete="username" className="field" />
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      <button type="submit" disabled={pending} className="btn w-fit">
        {pending ? "Opening" : "Enter the studio"}
      </button>
    </form>
  );
}
