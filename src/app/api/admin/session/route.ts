import { adminConfigured, isAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ authenticated: await isAdminSession(), configured: adminConfigured() });
}
