"use client";
import { formatRsvpDeadline } from "@/lib/rsvpDeadlineMessage";
import type { RsvpQuestion } from "@/data/weddingContent";
import { ExtraRsvpFields } from "./ExtraRsvpFields";

import React, { useState, useEffect } from "react";
import { Clock, Calendar, Send, Volume2, VolumeX, X } from "lucide-react";
import GuestPersonalization, { type PersonalizedGuestProps } from "./GuestPersonalization";
import LuxuryVenueMap from "./LuxuryVenueMap";
// import FeaturedWeddingSchedule from "./FeaturedWeddingSchedule";

interface WeddingEvent {
  title: string;
  time: string;
  location: string;
  icon: string;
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
    venueArea?: string;
    venueAddress?: string;
    coupleNames: [string, string];
    coupleSubtitles?: [string, string];
    weddingDate: string;
    timeLabel: string;
    events: WeddingEvent[];
    galleryImages: string[];
    heroImage?: string;
    coverTitle?: string;
    coverSubtitle?: string;
    invitationWording?: string;
    footerQuote?: string;
    mapUrl?: string;
    rsvpQuestions?: RsvpQuestion[];
  };
  wishes: GuestWish[];
  rsvpStatus: "accept" | "pending" | "decline" | null;
  setRsvpStatus: (status: "accept" | "pending" | "decline" | null) => void;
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
const FONT_SERIF = "var(--gold-font-serif, 'Times New Roman', Times, serif)";
const FONT_SCRIPT = "var(--gold-font-script, 'Pinyon Script', 'Great Vibes', cursive)";
const HEADING_TEXT_SHADOW = "0 5px 16px rgba(255, 244, 205, 0.95), 0 10px 28px rgba(255, 244, 205, 0.72), 0 4px 10px rgba(60, 42, 16, 0.12)";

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
    : (config.venue?.trim() || primaryEvent?.location || "Paradise Inn, Bolgoda ( Garden Area )");
  const mapSearchLocation = config.venueAddress?.trim() || eventLocation;

  const parsedWeddingDate = parseInvitationDate(config.weddingDate) || new Date();
  const toCalendarDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const buildCalendarUrl = (title: string, startDate: Date) => {
    const endDate = new Date(startDate);
    endDate.setHours(endDate.getHours() + 5);
    const coupleName = `${config.coupleNames?.[0] || "Ashen"} & ${config.coupleNames?.[1] || "Dulangi"}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${coupleName} ${title}`)}&dates=${toCalendarDate(startDate)}/${toCalendarDate(endDate)}&details=${encodeURIComponent(config.coupleSubtitles?.join(" & ") || "")}&location=${encodeURIComponent(eventLocation)}&ctz=Asia%2FColombo`;
  };
  const openingCalendarUrl = buildCalendarUrl("Wedding Celebration", parsedWeddingDate);
  const getEventCalendarUrl = (event: WeddingEvent) => {
    const timeMatch = event.time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    let startDate = parsedWeddingDate;

    if (timeMatch) {
      const dateParts = new Intl.DateTimeFormat("en-US", {
        timeZone: INVITATION_TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(parsedWeddingDate);
      const datePart = (type: Intl.DateTimeFormatPartTypes) => dateParts.find((part) => part.type === type)?.value || "";
      const hour = (Number(timeMatch[1]) % 12) + (timeMatch[3].toUpperCase() === "PM" ? 12 : 0);
      const localDate = `${datePart("year")}-${datePart("month")}-${datePart("day")}`;
      startDate = new Date(`${localDate}T${String(hour).padStart(2, "0")}:${timeMatch[2]}:00+05:30`);
    }

    return buildCalendarUrl(event.title, startDate);
  };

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
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Pinyon+Script&display=swap');
        :root {
          --gold-font-head: 'Playfair Display', Georgia, serif;
          --gold-font-serif: 'Times New Roman', Times, serif;
          --gold-font-script: 'Pinyon Script', cursive;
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
        fontVariantNumeric: "lining-nums",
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
            Joyfully invite you to celebrate their wedding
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
                <span>{weddingTime}</span>
              </div>
              <div className="text-center text-[#241606] font-semibold text-base sm:text-lg">
                <span>
                  <span className="block">{eventLocation}</span>
                  {config.venueArea?.trim() && (
                    <span className="mt-1 block text-sm font-normal italic">{config.venueArea}</span>
                  )}
                </span>
              </div>
            </div>

            {/* Add to Calendar button in hero card */}
            <div className="mt-5">
              <a
                href={openingCalendarUrl}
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
          <p className="mb-3 inline-flex items-center rounded-full border border-[#B8860B]/55 bg-[#FFF9E8]/90 px-4 py-1.5 text-[0.68rem] uppercase tracking-[0.32em] font-bold shadow-sm" style={{ color: "#6B4E16", fontFamily: FONT_HEAD }}>
            Date &amp; Venue
          </p>
          <h2 
            className="mx-auto w-fit leading-tight text-3xl sm:text-4xl md:text-5xl font-bold"
            style={{ 
              color: "#3C2A10",
              letterSpacing: "0.01em",
              fontFamily: FONT_SERIF,
              textShadow: HEADING_TEXT_SHADOW,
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

        
<div className="mx-auto max-w-3xl flex flex-col gap-8" style={{ fontFamily: FONT_SERIF }}>
          {/* Location with Map Card */}
          <LuxuryVenueMap
            location={mapSearchLocation}
            venueName={config.venue?.trim() || eventLocation}
            venueSubtitle={config.venueArea}
            venueTitle="The Venue"
            theme="gold"
            fontHead={FONT_SERIF}
            mapUrl={config.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearchLocation)}`}
          />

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
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.38em]" style={{ color: "#6B4E16", fontFamily: FONT_SERIF }}>
                The Wedding Ceremony 
              </p>
              <h3 
                className="mb-5 text-2xl font-bold sm:text-3xl"
                style={{ 
                  color: "#3C2A10",
                  fontFamily: FONT_SERIF,
                  letterSpacing: "0.03em",
                  textShadow: HEADING_TEXT_SHADOW,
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
                    href={getEventCalendarUrl(event)}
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

        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-16 sm:py-20 px-6 sm:px-8 border-t relative z-10" style={{ borderColor: "rgba(197, 155, 39, 0.25)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <p className="mb-3 inline-flex items-center rounded-full border border-[#B8860B]/55 bg-[#FFF9E8]/90 px-4 py-1.5 text-[0.68rem] uppercase tracking-[0.32em] font-bold shadow-sm" style={{ color: "#6B4E16", fontFamily: FONT_HEAD }}>Captured Moments</p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2" style={{ color: "#3C2A10", fontFamily: FONT_HEAD, textShadow: HEADING_TEXT_SHADOW }}>
              A Glimpse of Us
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
          <h2 className="text-3xl sm:text-4xl font-bold mt-2" style={{ color: "#3C2A10", fontFamily: FONT_HEAD, textShadow: HEADING_TEXT_SHADOW }}>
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

              <input type="text" placeholder="Your Name" required className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none bg-white/80 focus:bg-white shadow-sm" style={{ borderColor: "rgba(197, 155, 39, 0.45)", fontFamily: FONT_HEAD }} name="guestName" defaultValue={guestName || ""} readOnly={Boolean(guestName)} />
              {rsvpError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-800">{rsvpError}</p>}
              
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <button
                  type="button"
                  aria-pressed={rsvpStatus === "accept"}
                  onClick={() => setRsvpStatus("accept")}
                  className={`rounded-xl border px-2 py-3.5 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm sm:px-4 sm:text-xs sm:tracking-widest ${rsvpStatus === "accept" ? "bg-[#B8860B] text-white" : "bg-white/70 text-[#3C2A10] hover:bg-white"}`}
                  style={{ borderColor: "rgba(197, 155, 39, 0.45)", fontFamily: FONT_HEAD }}
                >
                  ✓ Attending
                </button>
                <button
                  type="button"
                  aria-pressed={rsvpStatus === "pending"}
                  onClick={() => setRsvpStatus("pending")}
                  className={`rounded-xl border px-2 py-3.5 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm sm:px-4 sm:text-xs sm:tracking-widest ${rsvpStatus === "pending" ? "bg-blue-700 text-white" : "bg-white/70 text-[#3C2A10] hover:bg-white"}`}
                  style={{ borderColor: "rgba(197, 155, 39, 0.45)", fontFamily: FONT_HEAD }}
                >
                  Pending
                </button>
                <button
                  type="button"
                  aria-pressed={rsvpStatus === "decline"}
                  onClick={() => setRsvpStatus("decline")}
                  className={`rounded-xl border px-2 py-3.5 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm sm:px-4 sm:text-xs sm:tracking-widest ${rsvpStatus === "decline" ? "bg-red-800 text-white" : "bg-white/70 text-[#3C2A10] hover:bg-white"}`}
                  style={{ borderColor: "rgba(197, 155, 39, 0.45)", fontFamily: FONT_HEAD }}
                >
                  ✕ Declining
                </button>
              </div>

              {rsvpStatus === "pending" && (
                <p className="text-xs text-[#7A5B37]">You can update your response later using this invitation link.</p>
              )}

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
      </footer>
    </div>
  );
}
