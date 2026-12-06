// The email as scripts/email-relay/email-relay.gs builds it, for the admin preview. The script runs
// inside Google, so the markup is repeated here; src/test/email-preview.test.ts keeps them equal.

import { DEFAULT_DESIGN, emailStyle } from "@/lib/design";
import type { EmailStyle } from "@/lib/design";

const SENDER_NAME = "אירועי השם הפקות";
const RTL = "direction:rtl;text-align:right;";
const FONT = "font-family:'Segoe UI',Arial,sans-serif;";
export const DEFAULT_EMAIL_STYLE: EmailStyle = emailStyle(DEFAULT_DESIGN.texts);

function esc(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function rsvpButton(href: string, label: string, filled: boolean, accent: string): string {
  const look = filled ? `background:${accent};color:#04222a;` : "background:#121a24;color:#f1f5f9;";
  return (
    `<a href="${href}" style="${FONT}${look}display:inline-block;border:1px solid ` +
    `${accent};text-decoration:none;font-size:15px;font-weight:800;padding:12px 20px;` +
    `border-radius:12px;margin:4px;">${esc(label)}</a>`
  );
}

// What one subscriber receives. The personal links are stand-ins that lead nowhere.
export function emailPreviewHtml(
  subject: string,
  body: string,
  site: string,
  withRsvp: boolean,
  style: EmailStyle = DEFAULT_EMAIL_STYLE,
): string {
  const accent = /^#[0-9a-fA-F]{6}$/u.test(style.accent) ? style.accent : "#22d3ee";
  const background = /^#[0-9a-fA-F]{6}$/u.test(style.background) ? style.background : "#0b1118";
  const title = subject
    .replaceAll(/[\r\n]+/gu, " ")
    .trim()
    .slice(0, 150);
  const paragraphs = body
    .trim()
    .slice(0, 5000)
    .split(/\n{2,}/u)
    .map((p) => `<p style="margin:0 0 14px;">${esc(p).replaceAll("\n", "<br>")}</p>`)
    .join("");
  const logo =
    `<img src="${site}/brand-partial.png" alt="${esc(SENDER_NAME)}"` +
    ' height="64" style="height:64px;width:auto;border:0;display:inline-block;">';
  const rsvpLink = `${site}/rsvp?preview=1`;
  const rsvp = withRsvp
    ? `<div style="${RTL}padding:6px 0 12px;text-align:center;">` +
      rsvpButton(`${rsvpLink}&a=yes`, style.rsvpYes, true, accent) +
      rsvpButton(`${rsvpLink}&a=no`, style.rsvpNo, false, accent) +
      "</div>"
    : "";
  const unsubscribe =
    `<div style="${RTL}${FONT}padding-top:6px;font-size:11px;color:#64748b;">` +
    `${esc(style.unsubscribe)} <a href="${site}/unsubscribe?preview=1` +
    `" style="color:${accent};">${esc(style.unsubscribeLink)}</a></div>`;
  const button =
    style.button === ""
      ? ""
      : `<div style="${RTL}padding:6px 0 4px;"><a href="${site}/` +
        `" style="${FONT}display:inline-block;background:${accent}` +
        ";color:#04222a;text-decoration:none;font-size:15px;font-weight:800;" +
        `padding:12px 26px;border-radius:12px;">${esc(style.button)}</a></div>`;
  return (
    `<div style="${RTL}${FONT}background:${background};padding:24px 10px;">` +
    `<div style="${RTL}max-width:560px;margin:0 auto;background:#121a24;` +
    'border:1px solid #1f3a44;border-radius:18px;overflow:hidden;">' +
    `<div style="${RTL}background:#0f1822;padding:22px 24px 18px;` +
    `border-bottom:2px solid ${accent};text-align:center;">` +
    logo +
    (style.tagline === ""
      ? ""
      : `<div style="${FONT}font-size:12px;letter-spacing:3px;color:${accent}` +
        `;padding-top:8px;text-align:center;">${esc(style.tagline)}</div>`) +
    "</div>" +
    `<div style="${RTL}${FONT}padding:26px 24px 10px;">` +
    `<div style="${RTL}${FONT}font-size:22px;font-weight:800;color:#f1f5f9;` +
    `padding-bottom:14px;">${esc(title)}</div>` +
    `<div style="${RTL}${FONT}font-size:15px;line-height:1.8;color:#cbd5e1;">` +
    paragraphs +
    "</div>" +
    rsvp +
    button +
    "</div>" +
    `<div style="${RTL}${FONT}padding:16px 24px 20px;font-size:11px;color:#64748b;">` +
    `${esc(style.footer)}${unsubscribe}</div>` +
    "</div>" +
    "</div>"
  );
}
