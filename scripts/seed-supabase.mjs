import fs from "node:fs";
import postgres from "postgres";
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.SUPABASE_DATABASE_URL) throw new Error("Set SUPABASE_DATABASE_URL in .env.local first.");
const sql = postgres(process.env.SUPABASE_DATABASE_URL, {max:1, prepare:false});
try {
  const schema = fs.readFileSync("supabase/schema.sql", "utf8");
  const projects = JSON.parse(fs.readFileSync("src/data/projects.json", "utf8"));
  const certificates = JSON.parse(fs.readFileSync("src/data/certificates.json", "utf8"));
  const {defaultProfile} = await import("../src/config/profile.ts");
  await sql.unsafe(schema).simple();
  await sql.begin(async tx => {
    for (const p of projects) {
      await tx`insert into portfolio.projects (id, slug, published, sort_order, data)
        values (${p.id}, ${p.slug}, ${p.published}, ${p.order}, ${tx.json(p)})
        on conflict (id) do nothing`;
    }
    for (const c of certificates) {
      await tx`insert into portfolio.certificates (id, published, sort_order, data)
        values (${c.id}, ${c.published !== false}, ${c.order ?? 100}, ${tx.json(c)})
        on conflict (id) do nothing`;
    }
    await tx`insert into portfolio.site_profile (id, data) values ('site', ${tx.json(defaultProfile)})
      on conflict (id) do nothing`;
  });
  const [{count:pc}] = await sql`select count(*)::int as count from portfolio.projects`;
  const [{count:cc}] = await sql`select count(*)::int as count from portfolio.certificates`;
  console.log(`Supabase schema prepared. projects=${pc} certificates=${cc}. Existing rows were kept.`);
} finally {
  await sql.end();
}
