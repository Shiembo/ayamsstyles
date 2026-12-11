import { Resend } from "resend";
import type { Enquiry, Settings } from "./types";

function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 140);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function detailRows(enquiry: Enquiry) {
  return [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone || ""],
    ["Wedding date", enquiry.weddingDate || ""],
    ["City", enquiry.city || ""],
    ["Need", enquiry.need || ""],
    ["Message", enquiry.message],
  ].filter(([, value]) => value);
}

export async function sendEnquiryEmails(enquiry: Enquiry, settings: Settings) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!key || !from) {
    return {
      emailStatus: "not_configured" as const,
      emailError: "Add RESEND_API_KEY and RESEND_FROM before mail can leave the studio.",
    };
  }

  const resend = new Resend(key);
  const rows = detailRows(enquiry);
  const studioText = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const studioHtml = `
    <html lang="en">
      <body style="font-family: Georgia, serif; color: #1a1614; line-height: 1.5;">
        <h1 style="font-weight: 500;">New enquiry for AYAMSSTYLES</h1>
        ${rows
          .map(
            ([label, value]) =>
              `<p><strong>${escapeHtml(label)}</strong><br />${escapeHtml(value).replaceAll("\n", "<br />")}</p>`,
          )
          .join("")}
        <p>Reply directly to this letter to reach ${escapeHtml(enquiry.name)}.</p>
      </body>
    </html>`;

  const studio = await resend.emails.send(
    {
      from,
      to: [settings.enquiryEmail],
      replyTo: enquiry.email,
      subject: `Enquiry from ${oneLine(enquiry.name)}`,
      text: studioText,
      html: studioHtml,
    },
    { idempotencyKey: `enquiry/${enquiry.id}/studio` },
  );

  if (studio.error) {
    return { emailStatus: "failed" as const, emailError: studio.error.message };
  }

  const french = enquiry.locale === "fr";
  const guestSubject = french ? "AYAMSSTYLES a reçu votre demande" : "AYAMSSTYLES received your enquiry";
  const guestText = french
    ? `Bonjour ${enquiry.name},\n\nAYAMSSTYLES a bien reçu votre demande. Une réponse vous sera envoyée personnellement.\n\nVotre message :\n${enquiry.message}\n`
    : `Hello ${enquiry.name},\n\nAYAMSSTYLES has received your enquiry. A reply will come to you personally.\n\nYour message:\n${enquiry.message}\n`;
  const guestHtml = `
    <html lang="${french ? "fr" : "en"}">
      <body style="font-family: Georgia, serif; color: #1a1614; line-height: 1.5;">
        <h1 style="font-weight: 500;">AYAMSSTYLES</h1>
        <p>${escapeHtml(guestText).replaceAll("\n", "<br />")}</p>
      </body>
    </html>`;

  const guest = await resend.emails.send(
    {
      from,
      to: [enquiry.email],
      replyTo: settings.enquiryEmail,
      subject: guestSubject,
      text: guestText,
      html: guestHtml,
    },
    { idempotencyKey: `enquiry/${enquiry.id}/guest` },
  );

  if (guest.error) {
    return {
      emailStatus: "partial" as const,
      emailError: `The studio letter was sent. The confirmation was not: ${guest.error.message}`,
    };
  }

  return { emailStatus: "sent" as const, emailError: "" };
}
