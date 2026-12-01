import type { RsvpQuestion } from "./weddingContent";

export interface WeddingEvent {
  title: string;
  time: string;
  location: string;
  icon: string;
}

export interface GoldenSplendorConfig {
  id: string;
  name: string;
  category: "traditional";
  occasion: "wedding";
  desc: string;
  musicUrl: string;
  animationType: "particles";
  coupleNames: [string, string];
  coupleSubtitles?: [string, string];
  weddingDate: string;
  rsvpDeadline?: string;
  rsvpDelivery?: "system" | "whatsapp";
  rsvpWhatsappNumber?: string;
  timeLabel: string;
  dressCode?: string;
  venue?: string;
  venueArea?: string;
  venueAddress?: string;
  coverTitle?: string;
  coverSubtitle?: string;
  mapUrl?: string;
  heroImage: string;
  introVideoUrl: string;
  introVideoPoster: string;
  galleryImages: string[];
  events: WeddingEvent[];
  rsvpQuestions?: RsvpQuestion[];
  contentMode: "catalogue" | "customer";
}

export const GOLDEN_SPLENDOR_CONFIG: GoldenSplendorConfig = {
  id: "golden-splendor",
  name: "Golden Splendor",
  category: "traditional",
  occasion: "wedding",
  desc: "Regal wedding invitation in champagne ivory, burnished gold, and imperial bronze with cinematic envelope opening.",
  musicUrl: "/music/traditional.mp3",
  animationType: "particles",
  coupleNames: ["Ashen", "Dulangi"],
  weddingDate: "2027-01-04T17:00:00",
  rsvpDeadline: "",
  rsvpDelivery: "whatsapp",
  rsvpWhatsappNumber: "94768797007",
  timeLabel: "Monday, January 4, 2027 at 5:00 PM",
  dressCode: "",
  venue: "Paradise Inn, Bolgoda",
  venueArea: "Garden Area",
  venueAddress: "Paradise Inn, Bolgoda, Garden Area",
  mapUrl: "https://maps.app.goo.gl/KUgCGAHf21cGdgHv7",
  heroImage: "/golden-splendor/hero.webp",
  introVideoUrl: "/golden-splendor/envelope-open.mp4",
  introVideoPoster: "/golden-splendor/envelope-closed.webp",
  galleryImages: [
    "/royal-monarch/beach-1.webp",
    "/royal-monarch/beach-2.webp",
    "/royal-monarch/beach-3.webp",
    "/royal-monarch/beach-4.webp",
    "/royal-monarch/beach-5.webp",
    "/royal-monarch/beach-6.webp",
  ],
  events: [
    {
      title: "Poruwa ceremony",
      time: "5:31 PM",
      location: "Paradise Inn, Bolgoda, Garden Area",
      icon: "poruwa",
    },
  ],
  contentMode: "catalogue",
};
