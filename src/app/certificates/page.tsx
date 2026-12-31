import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { CertificateGallery } from "@/components/CertificateGallery";
import { Footer } from "@/components/Sections";
import { Sparkle } from "@/components/Decor";
import { getCertificates, getProfile } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Certificates, awards, and milestones from Callista Kushermyla's creative journey.",
};

export default async function CertificatesPage() {
  const [profile, certificates] = await Promise.all([getProfile(), getCertificates()]);
  return (
    <>
      <Navigation detail/>
      <main id="main" className="certificates-page">
        <div className="cert-rays" aria-hidden="true"/>
        <div className="cert-dots" aria-hidden="true"/>
        <Sparkle className="cert-deco cert-deco-a"/>
        <Sparkle className="cert-deco cert-deco-b"/>
        <span className="cert-ghost" aria-hidden="true">PROUD</span>
        <div className="cert-inner">
          <Link className="back-link" href="/#about"><ArrowLeft size={18}/> Back to portfolio</Link>
          <header className="cert-head">
            <div>
              <p className="section-tag">✦ PROOF OF PLAY &amp; GROWTH</p>
              <h1>Certificates<span className="heading-dot">.</span></h1>
            </div>
            <div className="cert-head-side">
              <p>Little milestones from the journey — workshops, programs, and moments where I learned something new and turned it into work.</p>
              <span className="cert-count-badge"><Sparkle/>{certificates.length} {certificates.length === 1 ? "certificate" : "certificates"} on the shelf</span>
            </div>
          </header>
          <CertificateGallery certificates={certificates}/>
        </div>
      </main>
      <Footer profile={profile} detail/>
    </>
  );
}
