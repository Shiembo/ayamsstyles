"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Notice } from "@/components/notice";

const needs = ["bridal", "traditional", "couple", "weekend", "destination", "unsure"] as const;

export function EnquireForm() {
  const t = useTranslations("enquire");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/enquire", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...data, locale }),
    });
    if (!response.ok) {
      setStatus("error");
      return;
    }
    setStatus("sent");
    form.reset();
  }

  if (status === "sent") {
    return <Notice placement="inline" notice={{ tone: "success", text: `${t("successTitle")}\n${t("successBody")}` }} />;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <Notice
        notice={status === "error" ? { tone: "error", text: t("error") } : null}
        onClose={() => setStatus("idle")}
      />
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        {t("name")}
        <input name="name" required autoComplete="name" className="field" />
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        {t("email")}
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          {t("phone")}
          <input name="phone" autoComplete="tel" className="field" />
        </label>
        <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          {t("date")}
          <input name="weddingDate" type="date" className="field" />
        </label>
      </div>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        {t("city")}
        <input name="city" className="field" />
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        {t("need")}
        <select name="need" className="field" defaultValue={t("needs.bridal")}>
          {needs.map((need) => (
            <option key={need} value={t(`needs.${need}`)}>
              {t(`needs.${need}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        {t("message")}
        <textarea name="message" required rows={6} className="field" />
      </label>
      <label className="hidden" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" disabled={status === "sending"} className="btn mt-2 w-fit">
        {status === "sending" ? t("sending") : t("send")}
      </button>
    </form>
  );
}
