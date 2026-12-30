// Badilisha namba ya ndani (07XXXXXXXX / 06XXXXXXXX) kuwa muundo wa WhatsApp
// wa kimataifa bila "+": 2557XXXXXXXX. Hutumika kutengeneza link ya wa.me.
export function toWaNumber(local: string): string {
  const d = local.replace(/\D/g, "");
  if (d.startsWith("255")) return d;
  if (d.startsWith("0")) return "255" + d.slice(1);
  return d;
}

// Safisha handle ya Instagram: ondoa @, URL na nafasi. Inarudisha null kama si sahihi.
export function instaHandle(input: string): string | null {
  let h = input.trim();
  if (!h) return null;
  h = h.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  h = h.replace(/[/?#].*$/, "");
  h = h.replace(/^@/, "").replace(/\s/g, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(h) ? h : null;
}