// ✅ RADHUB open-material route — src/app/m/[id]/route.ts
import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { isExternal, signedUrl } from "@/server/storage";

// Hufungua material: husaini link ya muda PALE TU mtu anapobonyeza "Open",
// badala ya kusaini kila material wakati ukurasa unaload (hiyo ndiyo
// ilikuwa inachelewesha). Pia huhakiki premium kabla ya kufungua.
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const home = new URL("/academics", req.url);

  const profile = await getProfile();
  if (!profile) return NextResponse.redirect(new URL("/login", req.url));
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.redirect(home);

  const sql = db();
  const [m] = (await sql`
    SELECT url, is_premium FROM materials WHERE id = ${id}::uuid
  `) as { url: string | null; is_premium: boolean | null }[];

  if (!m || !m.url) return NextResponse.redirect(home);

  // Premium gate: material ya premium inafunguliwa tu na mwenye premium au admin.
  const allowed = !m.is_premium || profile.premium || profile.role === "ADMIN";
  if (!allowed) return NextResponse.redirect(new URL("/premium", req.url));

  // Link ya nje inafunguliwa moja kwa moja; faili letu linasainiwa hapa.
  if (isExternal(m.url)) return NextResponse.redirect(m.url);
  const signed = await signedUrl(m.url);
  return NextResponse.redirect(signed ?? home);
}