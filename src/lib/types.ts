export const categories = ["Social Media Design", "Poster & Banner", "Branding & Visual Identity", "Presentation Design", "Video Editing", "Event Visual Design", "Design by Request", "Other Creative Works"] as const;
export type Category = typeof categories[number];
export type Media = { src: string; alt: string; kind?: "image" | "video"; poster?: string };
export type Project = {
  id: string; title: string; slug: string; category: Category; source: string;
  organization?: string; year?: string; role?: string; tools?: string[];
  description?: string; objective?: string; process?: string; result?: string;
  media: Media[]; featured: boolean; published: boolean; order: number;
};
export type Certificate = {
  id: string; title: string; issuer?: string; date?: string;
  image: string; published: boolean; order: number;
};
export type Experience = { name: string; year: string; role: string; description: string; projectSlugs: string[]; documentation?: string[] };
export type Profile = { name: string; profession: string; intro: string; about: string; education: string; interests: string[]; skills: string[]; tools: string[]; photo: string; socials: { instagram: string; linkedin: string; tiktok: string; whatsapp: string; email: string }; experiences: Experience[] };
