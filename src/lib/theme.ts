export type Tone = "pink" | "sun" | "lilac" | "mint" | "sky" | "coral" | "cream" | "lavender";

export function categoryTone(category: string): Tone {
  switch (category) {
    case "Social Media Design": return "pink";
    case "Poster & Banner": return "sun";
    case "Branding & Visual Identity": return "lilac";
    case "Presentation Design": return "mint";
    case "Video Editing": return "sky";
    case "Event Visual Design": return "coral";
    case "Design by Request": return "cream";
    case "Other Creative Works": return "lavender";
    default: return "cream";
  }
}
