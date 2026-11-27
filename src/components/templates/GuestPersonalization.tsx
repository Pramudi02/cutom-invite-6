"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { guestInvitationSentence, normalizeGuestAudience, type GuestAudience } from "@/data/guestAudience";

const MAX_GUEST_NAME_LENGTH = 80;

export interface PersonalizedGuestProps {
  guestName?: string;
}

interface GuestPersonalizationProps extends PersonalizedGuestProps {
  eyebrow?: string;
  invitationSentence?: string;
  recipientType?: GuestAudience;
  accentColor?: string;
  borderColor?: string;
  className?: string;
  fontFamily?: string;
  mutedColor?: string;
  radius?: string;
  surfaceColor?: string;
  textColor?: string;
}

export function normalizeGuestName(value: string | null | undefined) {
  if (typeof value !== "string") return undefined;

  const normalized = value
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, " ")
    .replace(/\s+/gu, " ")
    .trim();

  if (!normalized) return undefined;
  return Array.from(normalized).slice(0, MAX_GUEST_NAME_LENGTH).join("").trim() || undefined;
}

export default function GuestPersonalization({
  guestName,
  eyebrow = "This invitation is warmly reserved for",
  invitationSentence,
  recipientType,
  accentColor = "currentColor",
  borderColor = "color-mix(in srgb, currentColor 22%, transparent)",
  className = "",
  fontFamily = "var(--font-serif), Georgia, serif",
  mutedColor = "currentColor",
  radius = "1.5rem",
  surfaceColor = "transparent",
  textColor = "currentColor",
}: GuestPersonalizationProps) {
  const [linkAudience, setLinkAudience] = useState<GuestAudience>("individual");
  useEffect(() => {
    setLinkAudience(normalizeGuestAudience(new URLSearchParams(window.location.search).get("for")));
  }, []);
  if (!guestName) return null;
  const description = invitationSentence || guestInvitationSentence(recipientType || linkAudience);

  const frameStyle: CSSProperties = {
    background: surfaceColor,
    borderColor,
    borderRadius: radius,
    color: textColor,
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
  };

  return (
    <aside
      aria-label={`Invitation reserved for ${guestName}`}
      className={`relative mx-auto mb-8 max-w-xl overflow-hidden border px-5 py-5 text-center sm:px-8 shadow-sm ${className}`}
      style={frameStyle}
    >
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-0 h-px w-24 -translate-x-1/2"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
      />
      <p
        className="text-[0.62rem] sm:text-[0.68rem] font-semibold uppercase tracking-[0.32em]"
        style={{ color: mutedColor }}
      >
        {eyebrow}
      </p>
      <div className="mt-3 flex items-center justify-center gap-3 sm:gap-4">
        <span className="h-px w-8 sm:w-12" aria-hidden="true" style={{ backgroundColor: borderColor }} />
        <p
          className="min-w-0 break-words text-2xl leading-tight sm:text-[1.85rem] font-medium"
          style={{ color: accentColor, fontFamily }}
        >
          {guestName}
        </p>
        <span className="h-px w-8 sm:w-12" aria-hidden="true" style={{ backgroundColor: borderColor }} />
      </div>
      <p className="mt-3 text-xs sm:text-sm leading-relaxed opacity-80" style={{ color: mutedColor }}>
        {description}
      </p>
    </aside>
  );
}
