import { NextRequest } from "next/server";
import { isAdminSession, unauthorized } from "@/lib/auth";
import { DatabaseNotConfiguredError, listAllCertificates, removeCertificate, saveCertificate } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return Response.json({ error: error.message }, { status: 503 });
  }
  const message = error instanceof Error && error.message.length < 200 ? error.message : "";
  if (message && !/postgres|database|connection|ECONN|column|relation/i.test(message)) {
    return Response.json({ error: message }, { status: 400 });
  }
  console.error("Admin certificates error", error);
  return Response.json({ error: "Gagal menyimpan perubahan ke database. Coba lagi." }, { status: 500 });
}

export async function GET() {
  if (!(await isAdminSession())) return unauthorized();
  try {
    return Response.json({ certificates: await listAllCertificates() });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminSession())) return unauthorized();
  try {
    const certificate = await saveCertificate(await request.json());
    return Response.json({ ok: true, certificate });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminSession())) return unauthorized();
  try {
    const id = new URL(request.url).searchParams.get("id") || "";
    await removeCertificate(id);
    return Response.json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
