import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={
 metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3000"),
 title:{default:"Callista Kushermyla | Creative Portfolio",template:"%s | Callista Kushermyla"},
 description:"The colorful design portfolio of Callista Kushermyla, Graphic Designer & Visual Content Creator.",
 openGraph:{title:"Callista Kushermyla | Creative Portfolio",description:"Explore graphic design, visual content and creative projects.",type:"website",images:["/assets/a002.webp"]},
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
