import { adminConfigured } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDatabase();
  if (!db) {
    return Response.json({ ok: false, database: "not_configured", adminConfigured: adminConfigured(), timestamp: new Date().toISOString() });
  }
  try {
    const [projects] = await db`select count(*)::int as count from portfolio.projects`;
    const [published] = await db`select count(*)::int as count from portfolio.projects where published = true`;
    const [certificates] = await db`select count(*)::int as count from portfolio.certificates where published = true`;
    const [media] = await db`select count(*)::int as count from portfolio.media`;
    return Response.json({
      ok: true,
      database: "connected",
      projects: Number(projects?.count || 0),
      publishedProjects: Number(published?.count || 0),
      certificates: Number(certificates?.count || 0),
      media: Number(media?.count || 0),
      adminConfigured: adminConfigured(),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check error", error);
    return Response.json({ ok: false, database: "unavailable", adminConfigured: adminConfigured(), timestamp: new Date().toISOString() });
  }
}
