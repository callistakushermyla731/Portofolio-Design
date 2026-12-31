import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { WorksPreview } from "@/components/WorksPreview";
import { CertificatesPreview } from "@/components/CertificatesPreview";
import { About, Journey, Contact, Footer } from "@/components/Sections";
import { getCertificates, getProfile, getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [profile, projects, certificates] = await Promise.all([getProfile(), getProjects(), getCertificates()]);
  const published = projects.filter(project => project.published);
  const stats = {
    works: published.length,
    fields: new Set(published.map(project => project.category)).size,
    ventures: new Set(published.map(project => project.organization).filter(Boolean)).size || profile.experiences.length,
  };
  return (
    <>
      <Navigation/>
      <main id="main" className="home-main">
        <Hero profile={profile} stats={stats}/>
        <About profile={profile} worksCount={published.length}/>
        <Journey profile={profile} projects={published}/>
        <WorksPreview projects={published}/>
        <CertificatesPreview certificates={certificates}/>
        <Contact profile={profile}/>
      </main>
      <Footer profile={profile}/>
    </>
  );
}
