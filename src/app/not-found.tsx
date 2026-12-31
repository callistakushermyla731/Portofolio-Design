import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Butterfly, Sparkle } from "@/components/Decor";

export default function NotFound() {
  return (
    <main id="main" className="notfound-page">
      <div className="notfound-rays" aria-hidden="true"/>
      <Sparkle className="notfound-spark notfound-spark-a"/>
      <Sparkle className="notfound-spark notfound-spark-b"/>
      <div className="notfound-inner">
        <span className="notfound-butterfly" aria-hidden="true"><Butterfly/></span>
        <p className="section-tag">✦ ERROR 404</p>
        <h1>Oops, this page<br/>flew away<span className="heading-dot">.</span></h1>
        <p className="notfound-copy">The page you&apos;re looking for may have moved, been renamed, or never existed. The colorful corner of the archive is still right here.</p>
        <div className="notfound-actions">
          <Link className="button primary" href="/">Back to the archive <ArrowUpRight size={18}/></Link>
          <Link className="button secondary" href="/#works"><ArrowLeft size={17}/> Browse works</Link>
        </div>
        <span className="notfound-404" aria-hidden="true">4<span>✦</span>4</span>
      </div>
    </main>
  );
}
