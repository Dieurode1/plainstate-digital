import { site } from "../../../lib/site";

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  // Spam trap: real people never fill this hidden field
  if (str(body.website)) return Response.json({ ok: true });

  const name = str(body.name, 120);
  const email = str(body.email, 200);
  const company = str(body.company, 160);
  const team = str(body.team, 40);
  const business = str(body.business, 300);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("RESEND_API_KEY is not set");
    return Response.json({ ok: false }, { status: 500 });
  }

  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Company", company || "—"],
    ["Team size", team || "—"],
    ["Business", business || "—"],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html =
    `<h2 style="font-family:sans-serif">New free review request</h2>` +
    `<table style="font-family:sans-serif;font-size:14px">` +
    rows.map(([k, v]) => `<tr><td style="color:#666;padding:3px 14px 3px 0;vertical-align:top">${k}</td><td>${esc(v)}</td></tr>`).join("") +
    `</table>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: site.formFrom,
      to: [site.contactEmail],
      reply_to: email,
      subject: `New review request: ${name}${business ? " · " + business : company ? " · " + company : ""}`,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error("Email send failed", res.status, await res.text());
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true });
}
