import { NextRequest } from "next/server";
import { isAdminSession, unauthorized } from "@/lib/auth";
import { DatabaseNotConfiguredError, mediaExtension, saveMedia } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!(await isAdminSession())) return unauthorized();
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ error: "Pilih berkas gambar terlebih dahulu." }, { status: 400 });
    }
    if (!mediaExtension(file.type)) {
      return Response.json({ error: "Format tidak didukung. Gunakan JPG, PNG, WEBP, GIF, atau AVIF." }, { status: 400 });
    }
    if (file.size === 0) {
      return Response.json({ error: "Berkas gambar kosong." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return Response.json({ error: "Ukuran gambar maksimal 4 MB. Kompres dulu sebelum diunggah." }, { status: 413 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const media = await saveMedia(file.type, bytes);
    return Response.json({ ok: true, ...media });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    console.error("Admin upload error", error);
    return Response.json({ error: "Gagal mengunggah gambar ke database." }, { status: 500 });
  }
}
