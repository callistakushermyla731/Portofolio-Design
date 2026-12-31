import postgres from "postgres";
let connection: ReturnType<typeof postgres> | undefined;
export function getDatabase() {
  const url = process.env.SUPABASE_DATABASE_URL;
  if (!url) return null;
  connection ??= postgres(url, {max:4, prepare:false, idle_timeout:20, connect_timeout:8});
  return connection;
}
