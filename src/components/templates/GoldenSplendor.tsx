"use client";
import { formatRsvpDeadline } from "@/lib/rsvpDeadlineMessage";
import type { RsvpQuestion } from "@/data/weddingContent";
import { ExtraRsvpFields } from "./ExtraRsvpFields";

import React, { useState, useEffect } from "react";
import { Clock, MapPin, Calendar, Send, Volume2, VolumeX, X } from "lucide-react";
import GuestPersonalization, { type PersonalizedGuestProps } from "./GuestPersonalization";
import LuxuryVenueMap from "./LuxuryVenueMap";
// import FeaturedWeddingSchedule from "./FeaturedWeddingSchedule";

interface WeddingEvent {
  title: string;
  time: string;
  location: string;
  icon: string;
}

interface TimelineStep {
  year?: string;
  title: string;
  desc: string;
}

interface GuestWish {
  id: number;
  name: string;
  message: string;
  date: string;
}

interface GoldenSplendorProps extends PersonalizedGuestProps {
  config: {
    id: string;
    dressCode?: string;
    rsvpDeadline?: string;
    contentMode?: "catalogue" | "customer";
    venue?: string;
    venueAddress?: string;
    coupleNames: [string, string];
    coupleSubtitles?: [string, string];
    weddingDate: string;
    timeLabel: string;
    events: WeddingEvent[];
    timeline: TimelineStep[];
    galleryImages: string[];
    heroImage?: string;
    storyPhoto1?: string;
    coverTitle?: string;
    coverSubtitle?: string;
    invitationWording?: string;
    countdownTitle?: string;
    storyTitle?: string;
    storyText?: string;
    footerQuote?: string;
    mapUrl?: string;
    rsvpQuestions?: RsvpQuestion[];
  };
  timeLeft: { days: number; hours: number; minutes: number; seconds: number };
  wishes: GuestWish[];
  rsvpStatus: "accept" | "decline" | null;
  setRsvpStatus: (status: "accept" | "decline" | null) => void;
  rsvpError: string;
  rsvpSubmitting: boolean;
  guestCount: number;
  setGuestCount: (count: number) => void;
  submitted: boolean;
  handleRsvpSubmit: (event: React.FormEvent) => void;
  wishName: string;
  setWishName: (name: string) => void;
  wishMessage: string;
  setWishMessage: (message: string) => void;
  handleWishSubmit: (event: React.FormEvent) => void;
  wishSent: boolean;
  musicPlaying: boolean;
  setMusicPlaying: (playing: boolean) => void;
  isEmbed?: boolean;
  showCouplePhoto?: boolean;
}

const FONT_HEAD = "var(--gold-font-head, 'Playfair Display', Georgia, serif)";
const FONT_SERIF = "var(--gold-font-serif, 'Cormorant Garamond', Georgia, serif)";
const FONT_SCRIPT = "var(--gold-font-script, 'Pinyon Script', 'Great Vibes', cursive)";

const INVITATION_TIME_ZONE = "Asia/Colombo";

function parseInvitationDate(value: string) {
  const trimmedValue = value.trim();
  const normalizedValue = /^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)
    ? `${trimmedValue}T00:00:00+05:30`
    : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(trimmedValue)
      ? `${trimmedValue}+05:30`
      : trimmedValue;
  const date = new Date(normalizedValue);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatInvitationDate(value: string, options: Intl.DateTimeFormatOptions, fallback = "") {
  const date = parseInvitationDate(value);
  return date
    ? new Intl.DateTimeFormat("en-US", { ...options, timeZone: INVITATION_TIME_ZONE }).format(date)
    : fallback;
}

function getOrdinalSuffix(day: number) {
  const remainder = day % 100;
  if (remainder >= 11 && remainder <= 13) return "th";
  if (day % 10 === 1) return "st";
  if (day % 10 === 2) return "nd";
  if (day % 10 === 3) return "rd";
  return "th";
}

const CardFrameCorners = ({ size = 14 }: { size?: number }) => (
  <span aria-hidden="true" className="pointer-events-none">
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, top: "10px", left: "10px", borderTop: "1.5px solid rgba(197, 155, 39, 0.75)", borderLeft: "1.5px solid rgba(197, 155, 39, 0.75)", borderTopLeftRadius: "3px" }} />
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, top: "10px", right: "10px", borderTop: "1.5px solid rgba(197, 155, 39, 0.75)", borderRight: "1.5px solid rgba(197, 155, 39, 0.75)", borderTopRightRadius: "3px" }} />
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, bottom: "10px", left: "10px", borderBottom: "1.5px solid rgba(197, 155, 39, 0.75)", borderLeft: "1.5px solid rgba(197, 155, 39, 0.75)", borderBottomLeftRadius: "3px" }} />
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, bottom: "10px", right: "10px", borderBottom: "1.5px solid rgba(197, 155, 39, 0.75)", borderRight: "1.5px solid rgba(197, 155, 39, 0.75)", borderBottomRightRadius: "3px" }} />
  </span>
);

export default function GoldenSplendor({
  isEmbed = false,
  config,
  timeLeft,
  rsvpStatus,
  setRsvpStatus,
  rsvpError,
  rsvpSubmitting,
  guestCount,
  setGuestCount,
  submitted,
  handleRsvpSubmit,
  musicPlaying,
  setMusicPlaying,
  guestName,
  showCouplePhoto,
}: GoldenSplendorProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const showHeroImage = showCouplePhoto !== undefined ? showCouplePhoto : Boolean(config.heroImage);
  const formattedRsvpDeadline = formatRsvpDeadline(config.rsvpDeadline);

  const primaryEvent = config.events.find((event) => /homecoming|wedding|reception|poruwa/i.test(event.title)) || config.events[0];
  const weddingDay = Number(formatInvitationDate(config.weddingDate, { day: "numeric" }));
  const weddingWeekday = formatInvitationDate(config.weddingDate, { weekday: "long" }, config.timeLabel).toUpperCase();
  const weddingDateLabel = weddingDay
    ? `${weddingDay}${getOrdinalSuffix(weddingDay)} ${formatInvitationDate(config.weddingDate, { month: "long" })} ${formatInvitationDate(config.weddingDate, { year: "numeric" })}`
    : config.timeLabel;
  const weddingTime = formatInvitationDate(config.weddingDate, { hour: "numeric", minute: "2-digit", hour12: true }, primaryEvent?.time || "5:00 PM");
  const eventLocation = config.contentMode === "customer"
    ? (config.venueAddress?.trim() || config.venue?.trim() || primaryEvent?.location?.trim() || "")
    : (config.venue?.trim() || primaryEvent?.location || "Paradise inn bolgoda ( Garden Hall )");
  const mapSearchLocation = config.venueAddress?.trim() || eventLocation;

  const parsedWeddingDate = parseInvitationDate(config.weddingDate) || new Date();
  const toCalendarDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calendarStart = toCalendarDate(parsedWeddingDate);
  const calendarEndDate = new Date(parsedWeddingDate);
  calendarEndDate.setHours(calendarEndDate.getHours() + 5);
  const calendarEnd = toCalendarDate(calendarEndDate);
  const calUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${config.coupleNames?.[0] || "Ashen"} & ${config.coupleNames?.[1] || "Dulangi"} ${primaryEvent?.title || "Wedding Celebration"}`)}&dates=${calendarStart}/${calendarEnd}&details=${encodeURIComponent(config.coupleSubtitles?.join(" & ") || "")}&location=${encodeURIComponent(eventLocation)}&ctz=Asia%2FColombo`;

  const [bgImage, setBgImage] = useState("/golden-splendor/velvet-web.webp");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setBgImage("/golden-splendor/velvet-mobile.webp");
      } else {
        setBgImage("/golden-splendor/velvet-web.webp");
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const styleId = "gold-splendor-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Pinyon+Script&display=swap');
        :root {
          --gold-font-head: 'Playfair Display', Georgia, serif;
          --gold-font-serif: 'Cormorant Garamond', Georgia, serif;
          --gold-font-script: 'Pinyon Script', cursive;
        }
        @keyframes goldGleamSheen {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gold-gleam {
          color: #2C1E0A;
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: goldGleamSheen 7s ease-in-out infinite;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const renderAnimatedLetters = (text: string, startDelay: number, baseClass: string = "inline-block") => {
    return text.split("").map((char, index) => {
      const delay = startDelay + index * 0.04;
      return (
        <span
          key={index}
          className={baseClass + " transition-all duration-[0.7s] ease-[cubic-bezier(0.16,1,0.3,1)]"}
          style={{
            color: "#241606",
            opacity: mounted ? 1 : 0.95,
            transform: mounted ? "translateY(0)" : "translateY(8px)",
            transitionDelay: `${delay}s`,
            whiteSpace: char === " " ? "pre" : "normal"
          }}
        >
          {char}
        </span>
      );
    });
  };

  return (
    <div
      className="relative overflow-hidden overflow-x-hidden w-full min-h-screen text-center pb-28"
      style={{
        backgroundColor: "#FAF3E3",
        color: "#4A3720",
        fontFamily: FONT_SERIF,
        fontSize: "17px",
        lineHeight: "1.7",
      }}
    >
      {/* Background textures */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center transition-all duration-300"
        style={{
          backgroundImage: `radial-gradient(75% 64% at 50% 46%, rgba(250, 243, 227, 0.95), rgba(250, 243, 227, 0.65) 44%, rgba(250, 243, 227, 0.25) 66%, transparent 78%), url(${bgImage})`,
        }}
      />

      {/* Fixed Music Toggle */}
      {!isEmbed && (
        <button
          type="button"
          data-invitation-music
          onClick={() => setMusicPlaying(!musicPlaying)}
          className="fixed right-4 top-4 z-[90] grid h-11 w-11 place-items-center rounded-full transition-all duration-300 hover:scale-105 active:scale-95 sm:right-6 sm:top-6 sm:h-12 sm:w-12 border cursor-pointer"
          style={{
            background: "rgba(255, 252, 242, 0.9)",
            color: "#B8860B",
            borderColor: "rgba(197, 155, 39, 0.6)",
            boxShadow: "0 10px 24px rgba(60, 42, 16, 0.16)",
          }}
          aria-label={musicPlaying ? "Pause music" : "Play music"}
        >
          {musicPlaying ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </button>
      )}

      {/* Hero Section */}
      <section id="hero" className="relative flex flex-col items-stretch overflow-hidden px-4 pt-20 pb-16 min-h-[92svh] justify-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" style={{ backgroundImage: "radial-gradient(72% 64% at 50% 46%, rgba(255, 250, 238, 0.95), rgba(250, 243, 227, 0.75) 46%, transparent 78%), radial-gradient(60% 46% at 50% 40%, rgba(245, 230, 195, 0.5), transparent 72%)" }} />

        <div className="relative z-20 w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center px-4 py-4">
          
          {/* Top Royal Badge */}
          <div 
            className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full border shadow-sm transition-all duration-700 mb-4"
            style={{
              background: "linear-gradient(135deg, rgba(255, 253, 247, 0.95) 0%, rgba(253, 244, 224, 0.9) 100%)",
              borderColor: "rgba(197, 155, 39, 0.55)",
              boxShadow: "0 4px 12px rgba(60, 42, 16, 0.06)",
              opacity: mounted ? 1 : 0.95,
              transform: mounted ? "translateY(0)" : "translateY(-6px)",
            }}
          >
            <span className="h-1.5 w-1.5 rotate-45" style={{ background: "#B8860B" }} />
            <span 
              className="text-[0.72rem] sm:text-[0.78rem] uppercase tracking-[0.44em] font-bold"
              style={{ color: "#8C6514", fontFamily: FONT_HEAD }}
            >
              Wedding Invitation
            </span>
            <span className="h-1.5 w-1.5 rotate-45" style={{ background: "#B8860B" }} />
          </div>

          {/* Guest Personalization if provided */}

          <p 
            className="text-xs uppercase tracking-[0.42em] font-semibold mb-3 transition-all duration-700" 
            style={{ 
              color: "#8C6514", 
              fontFamily: FONT_HEAD,
              opacity: mounted ? 1 : 0.95,
            }}
          >
            {config.coverTitle || "Together with their families"}
          </p>

          {/* Couple Image Before Names - frameless cutout without border */}
          {showHeroImage && (
            <div className="my-5 mx-auto flex items-center justify-center">
              <img
                src={config.heroImage || "/golden-splendor/hero.webp"}
                alt={`${config.coupleNames?.[0] || "Ashen"} & ${config.coupleNames?.[1] || "Dulangi"}`}
                className="mx-auto w-full max-w-[220px] sm:max-w-[260px] md:max-w-[290px] select-none transition-all duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] object-contain"
                style={{
                  filter: "drop-shadow(0 20px 32px rgba(80, 50, 15, 0.28))",
                  opacity: mounted ? 1 : 0.95,
                  transform: mounted ? "translateY(0)" : "translateY(16px)",
                }}
                loading="eager"
              />
            </div>
          )}

          {/* Couple Names in Playfair Display with elegant script & */}
          <div className="my-3 flex flex-col items-center">
            <h1
              className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#241606] leading-[1.08]"
              style={{
                fontFamily: FONT_HEAD,
                textShadow: "0 2px 14px rgba(60, 42, 16, 0.12)"
              }}
            >
              {renderAnimatedLetters(config.coupleNames?.[0] || "Ashen", 0.2)}
            </h1>
            <span
              className="my-1 sm:my-2 inline-block font-normal text-3xl sm:text-4xl md:text-5xl text-[#B8860B] leading-none transition-all duration-700"
              style={{
                fontFamily: FONT_SCRIPT,
                opacity: mounted ? 1 : 0.95,
                transform: mounted ? "scale(1)" : "scale(0.85)",
              }}
            >
              &amp;
            </span>
            <h1
              className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#241606] leading-[1.08]"
              style={{
                fontFamily: FONT_HEAD,
                textShadow: "0 2px 14px rgba(60, 42, 16, 0.12)"
              }}
            >
              {renderAnimatedLetters(config.coupleNames?.[1] || "Dulangi", 0.45)}
            </h1>
          </div>

          {/* Couple Subtitles */}
          {config.coupleSubtitles && (
            <p className="mt-2 text-sm sm:text-base text-[#6A4A20] max-w-md italic tracking-wide">
              {config.coupleSubtitles[0]} &bull; {config.coupleSubtitles[1]}
            </p>
          )}

          {/* Ornate Filigree Divider */}
          <div className="my-5 sm:my-6">
            <span className="inline-flex items-center justify-center gap-2.5" style={{ width: "170px" }} aria-hidden="true">
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "#B8860B" }} />
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(197, 155, 39, 0.9))" }} />
              <span className="relative grid h-4 w-4 shrink-0 rotate-45 place-items-center" style={{ border: "1px solid #B8860B", background: "rgba(255, 250, 238, 0.95)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#B8860B" }} />
              </span>
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(197, 155, 39, 0.9), transparent)" }} />
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "#B8860B" }} />
            </span>
          </div>

          <p 
            className="max-w-[42ch] text-[1.1rem] sm:text-[1.24rem] leading-relaxed italic transition-all duration-700" 
            style={{ 
              color: "#4D351A", 
              fontFamily: FONT_SERIF,
              opacity: mounted ? 1 : 0.95,
              textShadow: "0 1px 2px rgba(255, 252, 242, 0.8)"
            }}
          >
            A Golden Celebration of Love, Radiance, and New Beginnings
          </p>

          {/* Gilded Royal Date & Venue Card */}
          <div 
            className="mt-7 w-full max-w-md mx-auto rounded-3xl border p-6 sm:p-7 text-center relative overflow-hidden transition-all duration-700 shadow-lg"
            style={{
              background: "linear-gradient(145deg, rgba(255, 253, 247, 0.95) 0%, rgba(254, 247, 233, 0.9) 100%)",
              border: "1.5px solid rgba(197, 155, 39, 0.55)",
              boxShadow: "0 20px 40px -15px rgba(60, 42, 16, 0.16), 0 0 25px -10px rgba(184, 134, 11, 0.25), inset 0 1px 2px rgba(255, 255, 255, 0.95)",
              opacity: mounted ? 1 : 0.95,
              transform: mounted ? "translateY(0)" : "translateY(12px)",
            }}
          >
            <CardFrameCorners size={12} />
            <p className="text-[11px] uppercase tracking-[0.34em] font-bold text-[#8C6514] mb-1.5" style={{ fontFamily: FONT_HEAD }}>
              {weddingWeekday}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#241606] mb-3" style={{ fontFamily: FONT_HEAD }}>
              {weddingDateLabel}
            </h2>
            
            <div className="mx-auto my-3 h-px w-20" style={{ background: "linear-gradient(90deg, transparent, rgba(197, 155, 39, 0.8), transparent)" }} />
            
            <div className="flex flex-col items-center gap-2 text-[#4D351A] text-sm sm:text-base font-medium">
              <div className="flex items-center gap-2 text-[#8C6514] font-semibold">
                <Clock className="w-4 h-4 text-[#B8860B]" />
                <span>at {weddingTime}</span>
              </div>
              <div className="flex items-center gap-2 text-[#241606] font-semibold text-base sm:text-lg">
                <MapPin className="w-4 h-4 text-[#B8860B]" />
                <span>{eventLocation}</span>
              </div>
            </div>

            {/* Add to Calendar button in hero card */}
            <div className="mt-5">
              <a
                href={calUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-[#241606] transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-md"
                style={{
                  background: "linear-gradient(135deg, #F3D98B 0%, #E8C15A 50%, #C89B2E 100%)",
                  border: "1px solid rgba(197, 155, 39, 0.6)",
                  boxShadow: "0 6px 16px rgba(184, 134, 11, 0.25)"
                }}
              >
                <Calendar className="w-3.5 h-3.5 text-[#241606]" /> Add to Calendar
              </a>
            </div>
          </div>

          {/* Scroll indicator */}
          <div 
            className="mt-10 sm:mt-12 flex flex-col items-center gap-2 pointer-events-none transition-all duration-[1s]"
            style={{
              opacity: mounted ? 1 : 0.9,
            }}
          >
            <span className="text-[10px] tracking-[0.45em] uppercase font-semibold" style={{ color: "rgba(140, 101, 20, 0.85)", fontFamily: FONT_HEAD }}>Scroll</span>
            <span aria-hidden="true" className="block w-px h-7" style={{ background: "linear-gradient(to bottom, #B8860B, transparent)", transformOrigin: "top" }} />
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section id="story" className="relative z-10 py-16 sm:py-24 px-4 sm:px-8 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(circle at 12px 12px, rgba(184, 134, 11, 0.22) 1.5px, transparent 2px)", backgroundSize: "32px 32px" }} />
        
        <div
          className="relative z-10 max-w-6xl mx-auto rounded-3xl p-6 sm:p-10 md:p-14 border"
          style={{
            background: "linear-gradient(135deg, rgba(255, 252, 242, 0.88) 0%, rgba(248, 238, 221, 0.76) 100%)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderColor: "rgba(197, 155, 39, 0.45)",
            boxShadow: "0 20px 48px rgba(60, 42, 16, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.85)",
          }}
        >
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="text-center md:text-left">
              <p className="tracking-[0.42em] uppercase text-xs font-semibold" style={{ color: "#8C6D2A", fontFamily: FONT_HEAD }}>
                Our Story
              </p>
              <div aria-hidden="true" className="h-px w-12 mt-3 mx-auto md:mx-0" style={{ background: "#B8860B", opacity: 0.65 }} />
              <h2 
                className="mt-6 font-bold leading-[1.15] animate-gold-gleam" 
                style={{ 
                  color: "#2C1E0A",
                  backgroundImage: "linear-gradient(103deg, #2C1E0A 0%, #B8860B 35%, #D4AF37 60%, #2C1E0A 100%)", 
                  fontSize: "clamp(1.9rem, 4.5vw, 3.2rem)", 
                  fontFamily: FONT_HEAD, 
                  letterSpacing: "0.01em" 
                }}
              >
                Gilded Hearts, Eternal Bond
              </h2>

              <div className="mt-8 space-y-6 text-left">
                {(config.timeline && config.timeline.length > 0 ? config.timeline : []).map((step, index) => (
                  <article
                    key={index}
                    className="relative pl-5 border-l-2 transition-transform duration-200"
                    style={{ borderColor: "rgba(197, 155, 39, 0.55)" }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[5px] top-1.5 h-2 w-2 rotate-45"
                      style={{ background: "#B8860B", boxShadow: "0 0 6px rgba(184, 134, 11, 0.6)" }}
                    />
                    {step.year && step.year.trim() && (
                      <span className="block text-xs uppercase tracking-widest font-semibold mb-1" style={{ color: "#B8860B" }}>
                        {step.year}
                      </span>
                    )}
                    {step.title && (
                      <h3
                        className="text-lg sm:text-xl font-medium"
                        style={{ color: "#3C2A10", fontFamily: FONT_HEAD, fontSize: "1.25rem" }}
                      >
                        {step.title}
                      </h3>
                    )}
                    {step.desc && (
                      <p
                        className="mt-1.5 text-sm sm:text-base leading-relaxed italic"
                        style={{ color: "#5C4328", fontFamily: FONT_SERIF, fontSize: "1.08rem", lineHeight: 1.65 }}
                      >
                        {step.desc}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Story graphic illustration */}
            <div className="relative mx-auto flex items-center justify-center" style={{ width: "min(380px, 100%)", aspectRatio: "1 / 1" }}>
              <img
                src={config.storyPhoto1 || "/golden-splendor/story.webp"}
                alt="Our Story illustration"
                className="w-full h-full object-contain select-none transition-transform duration-700 hover:scale-105"
                style={{ filter: "drop-shadow(0 18px 30px rgba(60, 42, 16, 0.18))" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Countdown Section */}
      <section id="countdown-block" className="py-12 px-6 relative z-10">
        <div 
          className="max-w-2xl mx-auto rounded-[24px] border p-8 sm:p-10 text-center" 
          style={{ 
            background: "linear-gradient(160deg, rgba(255, 252, 242, 0.88), rgba(248, 238, 221, 0.76))", 
            backdropFilter: "blur(14px)", 
            WebkitBackdropFilter: "blur(14px)",
            border: "1.5px solid rgba(197, 155, 39, 0.55)", 
            boxShadow: "0 24px 50px -28px rgba(60, 42, 16, 0.18), 0 0 34px -18px rgba(184, 134, 11, 0.35)" 
          }}
        >
          <CardFrameCorners size={14} />
          <p className="text-[10px] tracking-[0.45em] uppercase font-bold text-[#8C6D2A]" style={{ fontFamily: FONT_HEAD }}>
            {config.countdownTitle || "Counting Down"}
          </p>
          <h2 
            className="text-2xl sm:text-3xl font-bold mt-2 animate-gold-gleam" 
            style={{ 
              color: "#2C1E0A",
              backgroundImage: "linear-gradient(103deg, #2C1E0A 0%, #B8860B 35%, #D4AF37 60%, #2C1E0A 100%)",
              fontFamily: FONT_HEAD
            }}
          >
            Until We Say Forever
          </h2>
          <p className="mt-1 text-xs italic text-[#7A5B37] mb-6">Until we welcome you to our celebration</p>
          
          <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
            {[{ label: "Days", val: timeLeft.days }, { label: "Hours", val: timeLeft.hours }, { label: "Minutes", val: timeLeft.minutes }, { label: "Seconds", val: timeLeft.seconds }].map(item => (
              <div 
                key={item.label} 
                className="py-4 sm:py-5 px-1 rounded-2xl border transition-transform duration-300 hover:-translate-y-1" 
                style={{ 
                  background: "linear-gradient(135deg, rgba(255, 246, 214, 0.85) 0%, rgba(247, 224, 168, 0.6) 45%, rgba(218, 168, 85, 0.4) 100%)",
                  border: "1.5px solid rgba(197, 155, 39, 0.55)",
                  boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.9), 0 8px 20px rgba(60, 42, 16, 0.12)"
                }}
              >
                <span className="block text-2xl sm:text-4xl font-bold tabular-nums text-[#3C2A10]" style={{ fontFamily: FONT_HEAD }}>
                  {String(item.val).padStart(2, "0")}
                </span>
                <span className="block text-[9px] uppercase tracking-[0.24em] mt-1 text-[#7A5B37] font-semibold" style={{ fontFamily: FONT_HEAD }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Schedule of Events commented out as requested */}
      {/* <FeaturedWeddingSchedule
        events={config.events}
        theme="gold"
        headingFont={FONT_HEAD}
        isCustomerContent={config.contentMode === "customer"}
      /> */}

      {/* When & Where Section */}
      <section id="when-and-where" className="py-16 sm:py-20 px-4 relative z-10">
        <div className="mb-10 text-center sm:mb-14">
          <p className="mb-2 text-[0.68rem] uppercase tracking-[0.46em] font-bold" style={{ color: "#8C6D2A", fontFamily: FONT_HEAD }}>
            Date &amp; Venue
          </p>
          <h2 
            className="mx-auto w-fit leading-tight text-3xl sm:text-4xl md:text-5xl font-bold animate-gold-gleam" 
            style={{ 
              color: "#2C1E0A",
              backgroundImage: "linear-gradient(103deg, #2C1E0A 0%, #B8860B 35%, #D4AF37 60%, #2C1E0A 100%)", 
              letterSpacing: "0.01em",
              fontFamily: FONT_HEAD
            }}
          >
            When &amp; Where
          </h2>
          <div className="mt-4">
            <span className="inline-flex items-center justify-center gap-2" style={{ width: "200px" }} aria-hidden="true">
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "#B8860B" }} />
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(197, 155, 39, 0.9))" }} />
              <span className="relative grid h-3.5 w-3.5 shrink-0 rotate-45 place-items-center" style={{ border: "1px solid #B8860B", background: "rgba(255, 250, 238, 0.85)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#B8860B" }} />
              </span>
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(197, 155, 39, 0.9), transparent)" }} />
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "#B8860B" }} />
            </span>
          </div>
        </div>

        
<div className="mx-auto max-w-3xl flex flex-col gap-8">
          {config.events.filter((event) => event === primaryEvent).map((event, index) => (
            <article 
              key={`${event.title}-${index}`} 
              className="relative rounded-[24px] border p-8 text-center sm:p-11" 
              style={{ 
                background: "linear-gradient(160deg, rgba(255, 252, 242, 0.88), rgba(248, 238, 221, 0.76))", 
                backdropFilter: "blur(14px)", 
                WebkitBackdropFilter: "blur(14px)",
                border: "1.5px solid rgba(197, 155, 39, 0.55)", 
                boxShadow: "0 24px 50px -28px rgba(60, 42, 16, 0.18), 0 0 34px -18px rgba(184, 134, 11, 0.35)" 
              }}
            >
              <CardFrameCorners size={14} />
              <div className="mx-auto mb-3 flex items-center justify-center">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#B8860B]/60 bg-[#B8860B]/10 text-[#3C2A10] shadow-inner">
                  <Clock className="h-5 w-5 text-[#B8860B]" />
                </span>
              </div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.38em]" style={{ color: "#B8860B", fontFamily: FONT_HEAD }}>
                The Celebration
              </p>
              <h3 
                className="mb-5 text-2xl font-bold sm:text-3xl animate-gold-gleam" 
                style={{ 
                  color: "#2C1E0A",
                  backgroundImage: "linear-gradient(103deg, #2C1E0A 0%, #B8860B 35%, #D4AF37 60%, #2C1E0A 100%)",
                  fontFamily: FONT_HEAD,
                  letterSpacing: "0.03em"
                }}
              >
                {event.title}
              </h3>
              
              <div className="mx-auto my-4 h-px w-24" style={{ background: "linear-gradient(90deg, transparent, rgba(197, 155, 39, 0.8), transparent)" }} />

              <div className="flex flex-col items-center justify-center gap-3.5 text-base sm:text-lg" style={{ fontFamily: FONT_SERIF }}>
                <p className="flex items-center justify-center gap-2.5 text-lg sm:text-xl font-bold text-[#3C2A10]">
                  <Calendar className="h-5 w-5 text-[#B8860B]" /> {weddingWeekday}, {weddingDateLabel}
                </p>
                <p className="flex items-center justify-center gap-2.5 text-base sm:text-lg font-bold text-[#8C6D2A]">
                  <Clock className="h-5 w-5 text-[#B8860B]" /> {event.time || weddingTime}
                </p>
                {index === 0 && config.dressCode?.trim() && !/^(none|not necessary)$/i.test(config.dressCode.trim()) && (
                  <p className="text-base sm:text-lg font-bold text-[#3C2A10]">
                    Dress code: {config.dressCode.trim()}
                  </p>
                )}
              </div>

              {index === 0 && (
                <div className="mt-8">
                  <a
                    href={calUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-[#2A1D0B] shadow-xl cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95"
                    style={{ 
                      background: "linear-gradient(135deg, #D4AF37 0%, #F5E6C8 50%, #B8860B 100%)",
                      fontFamily: FONT_HEAD,
                      letterSpacing: "0.2em",
                      boxShadow: "0 10px 24px rgba(184, 134, 11, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.4)"
                    }}
                  >
                    <Calendar className="h-4 w-4" /> Add to Calendar
                  </a>
                </div>
              )}
            </article>
          ))}

          {/* Location with Map Card */}
          <LuxuryVenueMap
            location={mapSearchLocation}
            venueTitle={eventLocation}
            dateLabel={weddingDateLabel}
            theme="gold"
            fontHead={FONT_HEAD}
            mapUrl={config.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearchLocation)}`}
          />
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-16 sm:py-20 px-6 sm:px-8 border-t relative z-10" style={{ borderColor: "rgba(197, 155, 39, 0.25)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[10px] tracking-[0.45em] uppercase font-bold text-[#8C6D2A]" style={{ fontFamily: FONT_HEAD }}>Captured Moments</p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 animate-gold-gleam" style={{ color: "#2C1E0A", backgroundImage: "linear-gradient(103deg, #2C1E0A 0%, #B8860B 35%, #D4AF37 60%, #2C1E0A 100%)", fontFamily: FONT_HEAD }}>
              Moments in Gold
            </h2>
            <div className="mx-auto my-3 h-px w-20" style={{ background: "linear-gradient(90deg, transparent, rgba(197, 155, 39, 0.8), transparent)" }} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
            {config.galleryImages.map((src, i) => (
              <div 
                key={i} 
                onClick={() => setSelectedImage(src)}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl border cursor-pointer shadow-lg transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl" 
                style={{ borderColor: "rgba(197, 155, 39, 0.45)" }}
              >
                <img src={src} alt="Gallery" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                  <span className="text-xs uppercase tracking-widest text-[#FDF8EE] font-semibold" style={{ fontFamily: FONT_HEAD }}>View Photo</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div 
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md transition-opacity duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img src={selectedImage} alt="Expanded gallery view" className="max-w-full max-h-[85vh] object-contain rounded-2xl border shadow-2xl" style={{ borderColor: "rgba(197, 155, 39, 0.5)" }} />
            <button 
              type="button"
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white transition-colors cursor-pointer rounded-full bg-white/10 hover:bg-white/20"
              aria-label="Close image preview"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* RSVP Section */}
      <section id="rsvp" className="py-16 sm:py-20 px-4 relative z-10">
        <GuestPersonalization guestName={guestName} className="mb-6" />
        <div className="max-w-xl mx-auto rounded-[24px] border p-8 sm:p-12 text-center" style={{ background: "linear-gradient(160deg, rgba(255, 252, 242, 0.88), rgba(248, 238, 221, 0.76))", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", border: "1.5px solid rgba(197, 155, 39, 0.55)", boxShadow: "0 24px 50px -28px rgba(60, 42, 16, 0.18)" }}>
          <CardFrameCorners size={14} />
          <p className="text-[10px] tracking-[0.45em] uppercase font-bold text-[#8C6D2A]" style={{ fontFamily: FONT_HEAD }}>Celebrate With Us</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2 animate-gold-gleam" style={{ color: "#2C1E0A", backgroundImage: "linear-gradient(103deg, #2C1E0A 0%, #B8860B 35%, #D4AF37 60%, #2C1E0A 100%)", fontFamily: FONT_HEAD }}>
            Will You Join Us?
          </h2>
          <p className="mt-2 text-xs italic text-[#7A5B37] mb-3">Kindly respond to assist our preparations.</p>
          {formattedRsvpDeadline && <p className="mb-6 text-sm font-semibold text-[#8C6D2A]">RSVP before {formattedRsvpDeadline}</p>}

          {submitted ? (
            <div className="rounded-xl border p-6 bg-white/70 border-[#B8860B]/40 text-[#3C2A10]">
              <p className="text-sm font-bold uppercase tracking-widest text-[#B8860B]">Thank You!</p>
              <p className="mt-1 text-xs text-[#7A5B37]">Your RSVP has been recorded.</p>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="space-y-4">

              <input type="text" placeholder="Your Full Name" required className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none bg-white/80 focus:bg-white shadow-sm" style={{ borderColor: "rgba(197, 155, 39, 0.45)", fontFamily: FONT_HEAD }} name="guestName" defaultValue={guestName || ""} readOnly={Boolean(guestName)} />
              {rsvpError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-800">{rsvpError}</p>}
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRsvpStatus("accept")}
                  className={`rounded-xl border px-4 py-3.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-sm ${rsvpStatus === "accept" ? "bg-[#B8860B] text-white" : "bg-white/70 text-[#3C2A10] hover:bg-white"}`}
                  style={{ borderColor: "rgba(197, 155, 39, 0.45)", fontFamily: FONT_HEAD }}
                >
                  ✓ Attending
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus("decline")}
                  className={`rounded-xl border px-4 py-3.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-sm ${rsvpStatus === "decline" ? "bg-red-800 text-white" : "bg-white/70 text-[#3C2A10] hover:bg-white"}`}
                  style={{ borderColor: "rgba(197, 155, 39, 0.45)", fontFamily: FONT_HEAD }}
                >
                  ✕ Declining
                </button>
              </div>

              {rsvpStatus === "accept" && (
                <div className="rounded-xl border p-4 text-left border-[#B8860B]/35 bg-white/60">
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#8C6D2A] mb-2" style={{ fontFamily: FONT_HEAD }}>Number of Guests</p>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setGuestCount(Math.max(1, guestCount - 1))} className="h-8 w-8 rounded-full border text-sm font-bold border-[#B8860B] text-[#3C2A10] flex items-center justify-center cursor-pointer hover:bg-amber-100">-</button>
                    <span className="font-bold text-lg text-[#3C2A10] tabular-nums">{guestCount}</span>
                    <button type="button" onClick={() => setGuestCount(Math.min(10, guestCount + 1))} className="h-8 w-8 rounded-full border text-sm font-bold border-[#B8860B] text-[#3C2A10] flex items-center justify-center cursor-pointer hover:bg-amber-100">+</button>
                  </div>
                </div>
              )}
              {rsvpStatus === "accept" && <ExtraRsvpFields questions={config.rsvpQuestions} />}

              <button
                type="submit"
                disabled={rsvpSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-bold uppercase tracking-widest text-[#2A1D0B] shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] active:scale-95"
                style={{ 
                  background: "linear-gradient(135deg, #D4AF37 0%, #F5E6C8 50%, #B8860B 100%)",
                  fontFamily: FONT_HEAD,
                  letterSpacing: "0.22em",
                  boxShadow: "0 10px 24px rgba(184, 134, 11, 0.35)"
                }}
              >
                <Send className="h-4 w-4" /> {rsvpSubmitting ? "Sending RSVP..." : "Send RSVP"}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-center text-xs tracking-widest border-t relative z-10" style={{ borderColor: "rgba(197, 155, 39, 0.2)", color: "#8C6D2A" }}>
        <p className="uppercase italic" style={{ fontFamily: FONT_SERIF, fontSize: "1.05rem" }}>With love</p>
        <p className="mt-2 font-bold text-[#3C2A10] text-sm tracking-[0.16em] uppercase" style={{ fontFamily: FONT_HEAD }}>
          {config.coupleNames?.[0] || "Ashen"} &amp; {config.coupleNames?.[1] || "Dulangi"}
        </p>
        <a href="/login" className="mt-5 inline-block text-[10px] uppercase tracking-[0.24em] text-[#8C6D2A] underline-offset-4 hover:underline">
          Couple sign in
        </a>
      </footer>
    </div>
  );
}
