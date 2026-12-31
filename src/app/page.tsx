import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { Gallery } from "@/components/Gallery";
import { About, Journey, Toolkit, Contact, Marquee, Footer } from "@/components/Sections";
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
      <main id="main">
        <Hero profile={profile} stats={stats}/>
        <Marquee/>
        <About profile={profile} certCount={certificates.length}/>
        <Journey profile={profile} projects={published}/>
        <Gallery projects={published}/>
        <Toolkit profile={profile}/>
        <Contact profile={profile}/>
      </main>
      <Footer profile={profile}/>
    </>
  );
}
