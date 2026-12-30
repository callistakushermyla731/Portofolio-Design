"use client";
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";
import Link from "next/link";
export default function StudioPage() {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return <main className="setup"><h1>Studio setup</h1><p>Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET in .env.local, then restart the server. See README.md.</p><Link href="/">Back to portfolio</Link></main>;
  return <NextStudio config={config} />;
}
