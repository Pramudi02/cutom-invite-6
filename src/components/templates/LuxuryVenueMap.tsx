"use client";

import React, { useState } from "react";
import { MapPin, Navigation, Copy, Check, Compass } from "lucide-react";

export type VenueMapTheme = "gold" | "noir" | "velvet" | "sapphire" | "crimson" | "rose";

const DEFAULT_MAP_URL = "https://maps.app.goo.gl/r5DB5rNSiEspysdL6?g_st=ic";

interface LuxuryVenueMapProps {
  location: string;
  venueTitle?: string;
  dateLabel?: string;
  timeLabel?: string;
  theme?: VenueMapTheme;
  fontHead?: string;
  fontBody?: string;
  mapUrl?: string;
  className?: string;
}

const THEME_STYLES: Record<
  VenueMapTheme,
  {
    cardBg: string;
    cardBorder: string;
    cardShadow: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    titleColor: string;
    subtitleColor: string;
    dividerGrad: string;
    mapBorder: string;
    mapFilter: string;
    radarDot: string;
    radarPing: string;
    primaryBtnBg: string;
    primaryBtnText: string;
    primaryBtnShadow: string;
    primaryBtnBorder: string;
    secondaryBtnBg: string;
    secondaryBtnText: string;
    secondaryBtnBorder: string;
    cornerColor: string;
  }
> = {
  gold: {
    cardBg: "linear-gradient(160deg, rgba(255, 252, 244, 0.94), rgba(246, 236, 218, 0.88))",
    cardBorder: "1.5px solid rgba(197, 155, 39, 0.55)",
    cardShadow: "0 24px 50px -28px rgba(60, 42, 16, 0.22), 0 0 34px -18px rgba(184, 134, 11, 0.35)",
    badgeBg: "rgba(184, 134, 11, 0.1)",
    badgeText: "#8C6D2A",
    badgeBorder: "rgba(184, 134, 11, 0.3)",
    titleColor: "#3C2A10",
    subtitleColor: "#6B5233",
    dividerGrad: "linear-gradient(90deg, transparent, rgba(197, 155, 39, 0.85), transparent)",
    mapBorder: "1.5px solid rgba(197, 155, 39, 0.5)",
    mapFilter: "contrast(1.04) saturate(0.92) sepia(0.2) hue-rotate(-8deg) brightness(0.98)",
    radarDot: "#D4AF37",
    radarPing: "rgba(212, 175, 55, 0.7)",
    primaryBtnBg: "linear-gradient(135deg, #D4AF37 0%, #FFF3CC 50%, #B8860B 100%)",
    primaryBtnText: "#2A1D0B",
    primaryBtnShadow: "0 10px 24px rgba(184, 134, 11, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.6)",
    primaryBtnBorder: "1px solid rgba(212, 175, 55, 0.7)",
    secondaryBtnBg: "rgba(255, 255, 255, 0.8)",
    secondaryBtnText: "#6B5233",
    secondaryBtnBorder: "1px solid rgba(197, 155, 39, 0.4)",
    cornerColor: "#B8860B",
  },
  noir: {
    cardBg: "linear-gradient(160deg, rgba(18, 18, 24, 0.96), rgba(10, 10, 14, 0.98))",
    cardBorder: "1.5px solid rgba(212, 175, 55, 0.45)",
    cardShadow: "0 28px 60px -20px rgba(0, 0, 0, 0.8), 0 0 36px -12px rgba(212, 175, 55, 0.25)",
    badgeBg: "rgba(212, 175, 55, 0.12)",
    badgeText: "#E5C07B",
    badgeBorder: "rgba(212, 175, 55, 0.35)",
    titleColor: "#FFFFFF",
    subtitleColor: "#D1C7B7",
    dividerGrad: "linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.85), transparent)",
    mapBorder: "1.5px solid rgba(212, 175, 55, 0.45)",
    mapFilter: "invert(92%) hue-rotate(185deg) contrast(1.15) brightness(0.9) saturate(0.75)",
    radarDot: "#00FFFF",
    radarPing: "rgba(0, 255, 255, 0.7)",
    primaryBtnBg: "linear-gradient(135deg, #D4AF37 0%, #FFF3CC 50%, #B8860B 100%)",
    primaryBtnText: "#0A0A0D",
    primaryBtnShadow: "0 10px 28px rgba(212, 175, 55, 0.35)",
    primaryBtnBorder: "1px solid rgba(212, 175, 55, 0.8)",
    secondaryBtnBg: "rgba(255, 255, 255, 0.06)",
    secondaryBtnText: "#E5C07B",
    secondaryBtnBorder: "1px solid rgba(212, 175, 55, 0.35)",
    cornerColor: "#D4AF37",
  },
  velvet: {
    cardBg: "linear-gradient(160deg, rgba(255, 250, 248, 0.95), rgba(248, 237, 235, 0.92))",
    cardBorder: "1.5px solid rgba(176, 138, 63, 0.55)",
    cardShadow: "0 24px 50px -28px rgba(74, 11, 22, 0.28), 0 0 34px -18px rgba(176, 138, 63, 0.3)",
    badgeBg: "rgba(74, 11, 22, 0.08)",
    badgeText: "#6E1020",
    badgeBorder: "rgba(176, 138, 63, 0.4)",
    titleColor: "#4A0B16",
    subtitleColor: "#6B443B",
    dividerGrad: "linear-gradient(90deg, transparent, rgba(176, 138, 63, 0.85), transparent)",
    mapBorder: "1.5px solid rgba(176, 138, 63, 0.5)",
    mapFilter: "contrast(1.05) saturate(0.92) sepia(0.24) hue-rotate(330deg) brightness(0.97)",
    radarDot: "#D4B25E",
    radarPing: "rgba(212, 178, 94, 0.7)",
    primaryBtnBg: "linear-gradient(135deg, #4A0B16 0%, #6E1020 50%, #4A0B16 100%)",
    primaryBtnText: "#FFFFFF",
    primaryBtnShadow: "0 10px 24px rgba(74, 11, 22, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.3)",
    primaryBtnBorder: "1px solid rgba(212, 178, 94, 0.6)",
    secondaryBtnBg: "rgba(255, 255, 255, 0.85)",
    secondaryBtnText: "#4A0B16",
    secondaryBtnBorder: "1px solid rgba(176, 138, 63, 0.45)",
    cornerColor: "#B08A3F",
  },
  sapphire: {
    cardBg: "linear-gradient(160deg, rgba(250, 252, 255, 0.95), rgba(238, 244, 255, 0.9))",
    cardBorder: "1.5px solid rgba(70, 130, 195, 0.45)",
    cardShadow: "0 24px 50px -28px rgba(15, 36, 62, 0.22), 0 0 34px -18px rgba(59, 130, 246, 0.25)",
    badgeBg: "rgba(30, 58, 138, 0.08)",
    badgeText: "#1E3A8A",
    badgeBorder: "rgba(70, 130, 195, 0.35)",
    titleColor: "#0F243E",
    subtitleColor: "#2A4365",
    dividerGrad: "linear-gradient(90deg, transparent, rgba(70, 130, 195, 0.8), transparent)",
    mapBorder: "1.5px solid rgba(70, 130, 195, 0.45)",
    mapFilter: "contrast(1.03) saturate(0.92) hue-rotate(190deg) brightness(0.98)",
    radarDot: "#3B82F6",
    radarPing: "rgba(59, 130, 246, 0.7)",
    primaryBtnBg: "linear-gradient(135deg, #0F243E 0%, #1E3A8A 50%, #2563EB 100%)",
    primaryBtnText: "#FFFFFF",
    primaryBtnShadow: "0 10px 24px rgba(15, 36, 62, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.3)",
    primaryBtnBorder: "1px solid rgba(200, 155, 60, 0.6)",
    secondaryBtnBg: "rgba(255, 255, 255, 0.85)",
    secondaryBtnText: "#0F243E",
    secondaryBtnBorder: "1px solid rgba(70, 130, 195, 0.4)",
    cornerColor: "#3B82F6",
  },
  crimson: {
    cardBg: "linear-gradient(160deg, rgba(28, 5, 10, 0.96), rgba(16, 2, 5, 0.98))",
    cardBorder: "1.5px solid rgba(212, 175, 55, 0.48)",
    cardShadow: "0 28px 60px -20px rgba(0, 0, 0, 0.8), 0 0 36px -12px rgba(128, 13, 30, 0.4)",
    badgeBg: "rgba(128, 13, 30, 0.35)",
    badgeText: "#FFF0DF",
    badgeBorder: "rgba(212, 175, 55, 0.45)",
    titleColor: "#FFF0DF",
    subtitleColor: "#F7EBEB",
    dividerGrad: "linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.85), transparent)",
    mapBorder: "1.5px solid rgba(212, 175, 55, 0.45)",
    mapFilter: "contrast(1.05) saturate(0.95) sepia(0.22) hue-rotate(325deg) brightness(0.95)",
    radarDot: "#D4AF37",
    radarPing: "rgba(212, 175, 55, 0.7)",
    primaryBtnBg: "linear-gradient(135deg, #800D1E 0%, #4E0812 100%)",
    primaryBtnText: "#FFF0DF",
    primaryBtnShadow: "0 10px 24px rgba(128, 13, 30, 0.45)",
    primaryBtnBorder: "1px solid rgba(212, 175, 55, 0.6)",
    secondaryBtnBg: "rgba(255, 255, 255, 0.08)",
    secondaryBtnText: "#FFF0DF",
    secondaryBtnBorder: "1px solid rgba(212, 175, 55, 0.4)",
    cornerColor: "#D4AF37",
  },
  rose: {
    cardBg: "linear-gradient(160deg, rgba(255, 250, 251, 0.96), rgba(252, 242, 245, 0.92))",
    cardBorder: "1.5px solid rgba(183, 110, 121, 0.45)",
    cardShadow: "0 24px 50px -28px rgba(74, 21, 37, 0.2), 0 0 34px -18px rgba(183, 110, 121, 0.28)",
    badgeBg: "rgba(183, 110, 121, 0.12)",
    badgeText: "#7A1E37",
    badgeBorder: "rgba(183, 110, 121, 0.35)",
    titleColor: "#4A1525",
    subtitleColor: "#6B3344",
    dividerGrad: "linear-gradient(90deg, transparent, rgba(183, 110, 121, 0.8), transparent)",
    mapBorder: "1.5px solid rgba(183, 110, 121, 0.45)",
    mapFilter: "contrast(1.02) saturate(0.88) sepia(0.18) hue-rotate(310deg) brightness(0.99)",
    radarDot: "#B76E79",
    radarPing: "rgba(183, 110, 121, 0.7)",
    primaryBtnBg: "linear-gradient(135deg, #7A1E37 0%, #4A1525 100%)",
    primaryBtnText: "#FFFFFF",
    primaryBtnShadow: "0 10px 24px rgba(122, 30, 55, 0.35)",
    primaryBtnBorder: "1px solid rgba(183, 110, 121, 0.6)",
    secondaryBtnBg: "rgba(255, 255, 255, 0.85)",
    secondaryBtnText: "#4A1525",
    secondaryBtnBorder: "1px solid rgba(183, 110, 121, 0.4)",
    cornerColor: "#B76E79",
  },
};

function CornerAccents({ color }: { color: string }) {
  return (
    <>
      <svg className="absolute -top-1.5 -left-1.5 h-4 w-4 pointer-events-none" viewBox="0 0 16 16" fill="none">
        <path d="M1 15V3a2 2 0 0 1 2-2h12" stroke={color} strokeWidth="1.8" />
      </svg>
      <svg className="absolute -top-1.5 -right-1.5 h-4 w-4 pointer-events-none" viewBox="0 0 16 16" fill="none">
        <path d="M15 15V3a2 2 0 0 0-2-2H1" stroke={color} strokeWidth="1.8" />
      </svg>
      <svg className="absolute -bottom-1.5 -left-1.5 h-4 w-4 pointer-events-none" viewBox="0 0 16 16" fill="none">
        <path d="M1 1v12a2 2 0 0 0 2 2h12" stroke={color} strokeWidth="1.8" />
      </svg>
      <svg className="absolute -bottom-1.5 -right-1.5 h-4 w-4 pointer-events-none" viewBox="0 0 16 16" fill="none">
        <path d="M15 1v12a2 2 0 0 1-2 2H1" stroke={color} strokeWidth="1.8" />
      </svg>
    </>
  );
}

export default function LuxuryVenueMap({
  location,
  venueTitle = "Location & Directions",
  dateLabel,
  timeLabel,
  theme = "gold",
  fontHead = "'Playfair Display', Georgia, serif",
  fontBody,
  mapUrl = DEFAULT_MAP_URL,
  className = "",
}: LuxuryVenueMapProps) {
  const [copied, setCopied] = useState(false);
  const t = THEME_STYLES[theme] || THEME_STYLES.gold;

  const encodedLocation = encodeURIComponent(location || "Earl's Regency Hotel, Kandy");
  const googleMapsUrl = mapUrl || DEFAULT_MAP_URL;
  const appleMapsUrl = `https://maps.apple.com/?q=${encodedLocation}`;
  const embedUrl = `https://maps.google.com/maps?q=${encodedLocation}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(location);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`relative rounded-[26px] p-6 sm:p-9 md:p-11 text-center transition-all duration-300 ${className}`}
      style={{
        background: t.cardBg,
        border: t.cardBorder,
        boxShadow: t.cardShadow,
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
      }}
    >
      <CornerAccents color={t.cornerColor} />

      {/* Top Venue Badge */}
      <div className="mx-auto mb-3 flex items-center justify-center">
        <span
          className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] border shadow-sm"
          style={{
            backgroundColor: t.badgeBg,
            color: t.badgeText,
            borderColor: t.badgeBorder,
            fontFamily: fontHead,
          }}
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {venueTitle}
        </span>
      </div>

      {/* Prominent Venue Name */}
      <h3
        className="mt-2 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight"
        style={{
          color: t.titleColor,
          fontFamily: fontHead,
          letterSpacing: "-0.01em",
        }}
      >
        {location}
      </h3>

      {/* Optional Date & Time line */}
      {(dateLabel || timeLabel) && (
        <div
          className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-medium"
          style={{ color: t.subtitleColor, fontFamily: fontBody }}
        >
          {dateLabel && <span>{dateLabel}</span>}
          {dateLabel && timeLabel && <span className="opacity-50">•</span>}
          {timeLabel && <span className="font-semibold">{timeLabel}</span>}
        </div>
      )}

      {/* Elegant Divider */}
      <div className="mx-auto my-4 h-px w-24" style={{ background: t.dividerGrad }} />

      <p
        className="text-xs sm:text-sm italic font-medium mb-6 max-w-lg mx-auto"
        style={{ color: t.subtitleColor, fontFamily: fontBody }}
      >
        Tap the map or choose navigation below for live turn-by-turn GPS directions.
      </p>

      {/* Gilded Map Frame */}
      <div
        className="group relative overflow-hidden rounded-[20px] shadow-inner mb-6"
        style={{
          border: t.mapBorder,
          boxShadow: "inset 0 2px 10px rgba(0, 0, 0, 0.08)",
        }}
      >
        {/* Live Radar Overlay Chip */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex items-center gap-2 rounded-full px-3 py-1.5 backdrop-blur-md bg-black/60 border border-white/20 text-white shadow-lg">
          <span className="relative flex h-2.5 w-2.5">
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
              style={{ backgroundColor: t.radarPing }}
            />
            <span
              className="relative inline-flex h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: t.radarDot }}
            />
          </span>
          <span className="text-[9.5px] uppercase font-bold tracking-[0.16em] text-white/90">
            Interactive Venue Map
          </span>
        </div>

        {/* Embedded Map iframe */}
        <iframe
          title={`${location} Venue Map`}
          width="100%"
          height="320"
          style={{
            border: 0,
            display: "block",
            filter: t.mapFilter,
          }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={embedUrl}
        />
      </div>

      {/* Polished Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {/* Google Maps Primary CTA */}
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2.5 rounded-full px-7 sm:px-8 py-3.5 sm:py-4 text-xs font-bold uppercase tracking-[0.18em] shadow-xl cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95"
          style={{
            background: t.primaryBtnBg,
            color: t.primaryBtnText,
            border: t.primaryBtnBorder,
            boxShadow: t.primaryBtnShadow,
            fontFamily: fontHead,
          }}
        >
          <Navigation className="h-4 w-4 shrink-0" />
          <span>Open in Google Maps</span>
        </a>

        {/* Copy Address Button */}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-semibold tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
          style={{
            background: t.secondaryBtnBg,
            color: t.secondaryBtnText,
            border: t.secondaryBtnBorder,
          }}
          aria-label="Copy venue address"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span className="text-emerald-700 font-bold">Address Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0 opacity-70" />
              <span>Copy Address</span>
            </>
          )}
        </button>

        {/* Apple Maps Link */}
        <a
          href={appleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-[11px] font-medium tracking-wide transition-all duration-300 hover:opacity-100 opacity-75"
          style={{
            color: t.subtitleColor,
          }}
        >
          <Compass className="h-3.5 w-3.5 shrink-0" />
          <span>Apple Maps</span>
        </a>
      </div>
    </div>
  );
}
