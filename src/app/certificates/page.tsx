import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { CertificateGallery } from "@/components/CertificateGallery";
import certificates from "@/data/certificates.json";

export const metadata: Metadata = { title: "Certificates", description: "Certificates from Callista's portfolio." };

export default function CertificatesPage() {
  return <><Navigation detail/><main className="certificates-page section-pad">
    <Link className="back-link" href="/#about"><ArrowLeft size={18}/> Back to portfolio</Link>
    <div className="certificates-heading"><p className="section-tag">✦ CREATIVE ARCHIVE</p><h1>Certificates<span className="heading-dot">.</span></h1></div>
    <CertificateGallery certificates={certificates}/>
  </main></>;
}
