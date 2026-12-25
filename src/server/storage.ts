import { createClient } from "@supabase/supabase-js";

// Jina la "bucket" (folda ya siri) ya mafaili kwenye Supabase.
const BUCKET = "materials";

// Muunganisho wa Supabase Storage. Anwani na funguo zinatoka .env.local;
// hazihifadhiwi kamwe ndani ya code.
function client() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL or SUPABASE_SERVICE_KEY is missing. Add them to .env.local",
    );
  }
  return createClient(url, key);
}

// Je, hii ni link ya nje (http...) au ni njia ya faili letu la storage?
export function isExternal(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

// Hifadhi faili la PDF kwenye bucket ya siri; rudisha NJIA (path) yake.
// Njia hii ndiyo inayohifadhiwa kwenye database, si link.
export async function uploadPdf(file: File): Promise<string> {
  const path = `${crypto.randomUUID()}.pdf`;
  const supabase = client();
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: "application/pdf",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

// Aina za picha zinazoruhusiwa, na kiambishi (extension) cha kila moja.
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

// Je, aina ya picha inaruhusiwa?
export function isImageType(type: string): boolean {
  return type in IMAGE_TYPES;
}

// Hifadhi picha kwenye bucket ile ile; rudisha NJIA (path) yake.
export async function uploadImage(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Only JPG, PNG, WEBP or GIF images are allowed");
  const path = `${crypto.randomUUID()}.${ext}`;
  const supabase = client();
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

// Tengeneza link ya muda mfupi ya kufungua faili (default: dakika 10).
// Link hii inaisha, kwa hiyo haiwezi kusambazwa ikabaki inafanya kazi.
export async function signedUrl(
  path: string,
  seconds = 600,
): Promise<string | null> {
  const supabase = client();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, seconds);
  if (error || !data) return null;
  return data.signedUrl;
}