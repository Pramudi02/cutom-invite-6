import type { RsvpQuestion } from "./weddingContent";

export interface WeddingEvent {
  title: string;
  time: string;
  location: string;
  icon: string;
}

export interface TimelineStep {
  year?: string;
  title: string;
  desc: string;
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
  coupleSubtitles: [string, string];
  weddingDate: string;
  rsvpDeadline: string;
  timeLabel: string;
  dressCode?: string;
  venue?: string;
  venueAddress?: string;
  coverTitle?: string;
  coverSubtitle?: string;
  countdownTitle?: string;
  mapUrl?: string;
  heroImage: string;
  storyPhoto1: string;
  introVideoUrl: string;
  introVideoPoster: string;
  galleryImages: string[];
  timeline: TimelineStep[];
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
  coupleNames: ["Shehan", "Shalini"],
  coupleSubtitles: ["Shehan Silva", "Shalini Fernando"],
  weddingDate: "2027-05-03T10:00:00",
  rsvpDeadline: "2027-04-17",
  timeLabel: "Monday, May 3, 2027 at 10:00 AM",
  dressCode: "Formal",
  heroImage: "/golden-splendor/hero.webp",
  storyPhoto1: "/golden-splendor/story.webp",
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
  timeline: [
    {
      year: "",
      title: "The Beginning",
      desc: "A chance meeting on an ordinary day turned two strangers into inseparable friends.",
    },
    {
      year: "",
      title: "Falling in Love",
      desc: "Long conversations and shared dreams slowly grew into something far deeper than friendship.",
    },
    {
      year: "",
      title: "The Proposal",
      desc: "Under a sky full of stars, one quiet question changed everything: forever, yes.",
    },
    {
      year: "",
      title: "Building a Life",
      desc: "From a first home to countless little adventures, we built a whole world of our own.",
    },
    {
      year: "",
      title: "Forever Begins",
      desc: "Surrounded by the people we love most, we joyfully begin our happily ever after.",
    },
  ],
  events: [
    {
      title: "Wedding Celebration",
      time: "10:00 AM onwards",
      location: "Earl's Regency Hotel, Kandy",
      icon: "reception",
    },
    {
      title: "Photography Session",
      time: "11:30 AM",
      location: "Earl's Regency Hotel, Kandy",
      icon: "camera",
    },
    {
      title: "Wedding Lunch",
      time: "12:30 PM",
      location: "Earl's Regency Hotel, Kandy",
      icon: "utensils",
    },
    {
      title: "Music & Dancing",
      time: "2:00 PM",
      location: "Earl's Regency Hotel, Kandy",
      icon: "music",
    },
  ],
  contentMode: "catalogue",
};
