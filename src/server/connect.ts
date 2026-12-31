// Badilisha namba ya ndani (07XXXXXXXX / 06XXXXXXXX) kuwa muundo wa WhatsApp
// wa kimataifa bila "+": 2557XXXXXXXX. Hutumika kutengeneza link ya wa.me.
export function toWaNumber(local: string): string {
  const d = local.replace(/\D/g, "");
  if (d.startsWith("255")) return d;
  if (d.startsWith("0")) return "255" + d.slice(1);
  return d;
}

// Safisha handle ya Instagram: ondoa @, URL na nafasi. null kama si sahihi.
export function instaHandle(input: string): string | null {
  let h = input.trim();
  if (!h) return null;
  h = h.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  h = h.replace(/[/?#].*$/, "");
  h = h.replace(/^@/, "").replace(/\s/g, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(h) ? h : null;
}

// Safisha handle ya LinkedIn (sehemu ya /in/...). null kama si sahihi.
export function linkedinHandle(input: string): string | null {
  let h = input.trim();
  if (!h) return null;
  h = h.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, "");
  h = h.replace(/^https?:\/\/(www\.)?linkedin\.com\//i, "");
  h = h.replace(/[/?#].*$/, "");
  h = h.replace(/\s/g, "");
  return /^[A-Za-z0-9-]{3,100}$/.test(h) ? h : null;
}

// Safisha handle ya X (Twitter): ondoa @, URL. null kama si sahihi.
export function xHandle(input: string): string | null {
  let h = input.trim();
  if (!h) return null;
  h = h.replace(/^https?:\/\/(www\.)?(x\.com|twitter\.com)\//i, "");
  h = h.replace(/[/?#].*$/, "");
  h = h.replace(/^@/, "").replace(/\s/g, "");
  return /^[A-Za-z0-9_]{1,15}$/.test(h) ? h : null;
}