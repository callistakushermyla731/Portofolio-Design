import type { Metadata } from "next";
import { CertificatesView } from "@/components/CertificatesView";
import { getCertificates, getProfile } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Certificates, awards, and milestones from Callista Kushermyla's creative journey.",
};

export default async function CertificatesPage() {
  const [profile, certificates] = await Promise.all([getProfile(), getCertificates()]);
  return <CertificatesView profile={profile} certificates={certificates}/>;
}
