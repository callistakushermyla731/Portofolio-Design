import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { Welcome } from "@/components/Welcome";
import { Gallery } from "@/components/Gallery";
import { About, Journey, Toolkit, Contact, Marquee, Footer, Spotlights } from "@/components/Sections";
import { getProfile, getProjects } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function Home(){
 const [profile,projects]=await Promise.all([getProfile(),getProjects()]);
 return <><Navigation/><main><Hero profile={profile}/><Marquee/><Gallery projects={projects}/><About profile={profile}/><Journey profile={profile} projects={projects}/><Spotlights projects={projects}/><Toolkit profile={profile}/><Contact profile={profile}/></main>
  <Footer profile={profile}/><Welcome/></>
}
