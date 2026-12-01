"use client";

import type { CSSProperties } from "react";
import {
  Camera,
  Clock3,
  Gem,
  GlassWater,
  Heart,
  Music2,
  PartyPopper,
  Utensils,
  type LucideIcon,
} from "lucide-react";

interface ScheduleEvent {
  title: string;
  time: string;
  location: string;
  icon?: string;
}

type ScheduleTheme = "noir" | "gold" | "sapphire" | "rose" | "velvet" | "crimson";

const palettes: Record<ScheduleTheme, {
  accent: string;
  text: string;
  muted: string;
  cardBackground: string;
  border: string;
  shadow: string;
}> = {
  noir: {
    accent: "#D4AF37", text: "#F5E6C8", muted: "#C5BCAB",
    cardBackground: "linear-gradient(150deg, rgba(22,22,28,.94), rgba(12,12,16,.88))",
    border: "rgba(212,175,55,.44)", shadow: "0 20px 44px -25px rgba(0,0,0,.8)",
  },
  gold: {
    accent: "#956D16", text: "#3C2A10", muted: "#765A39",
    cardBackground: "linear-gradient(150deg, rgba(255,252,243,.96), rgba(247,237,216,.9))",
    border: "rgba(184,134,11,.5)", shadow: "0 20px 44px -25px rgba(90,64,20,.3)",
  },
  sapphire: {
    accent: "#1D4ED8", text: "#0F243E", muted: "#526B8A",
    cardBackground: "linear-gradient(150deg, rgba(255,255,255,.96), rgba(236,244,253,.94))",
    border: "rgba(61,113,173,.4)", shadow: "0 20px 44px -25px rgba(15,36,62,.24)",
  },
  rose: {
    accent: "#9B5273", text: "#4A1525", muted: "#815366",
    cardBackground: "linear-gradient(150deg, rgba(255,255,255,.96), rgba(252,236,242,.94))",
    border: "rgba(183,110,121,.48)", shadow: "0 20px 44px -25px rgba(74,21,37,.24)",
  },
  velvet: {
    accent: "#8A2135", text: "#380811", muted: "#7B5059",
    cardBackground: "linear-gradient(150deg, rgba(255,253,247,.94), rgba(250,236,221,.9))",
    border: "rgba(176,138,63,.55)", shadow: "0 20px 44px -25px rgba(74,11,22,.3)",
  },
  crimson: {
    accent: "#D4AF37", text: "#FFF0DF", muted: "#D8B4B4",
    cardBackground: "linear-gradient(150deg, rgba(34,8,13,.95), rgba(20,4,8,.9))",
    border: "rgba(212,175,55,.45)", shadow: "0 20px 44px -25px rgba(0,0,0,.78)",
  },
};

// Silver & Candlelight's event cards use a tall arched top and nearly square
// lower corners. Reuse that recognizable silhouette, not its silver palette.
const silverCandlelightArch = "10rem 10rem 0.5rem 0.5rem";

const scheduleIconByName: Record<string, LucideIcon> = {
  reception: PartyPopper,
  wedding: Heart,
  rings: Gem,
  ceremony: Gem,
  poruwa: Gem,
  church: Gem,
  glass: GlassWater,
  toast: GlassWater,
  camera: Camera,
  photography: Camera,
  utensils: Utensils,
  dinner: Utensils,
  lunch: Utensils,
  music: Music2,
  dancing: Music2,
  party: PartyPopper,
};

export function getScheduleIcon(event: ScheduleEvent): LucideIcon {
  const explicitIcon = (event.icon || "").toLowerCase().trim();
  if (scheduleIconByName[explicitIcon]) return scheduleIconByName[explicitIcon];
  const title = event.title.toLowerCase();
  if (/photo|camera/.test(title)) return Camera;
  if (/lunch|dinner|meal|feast/.test(title)) return Utensils;
  if (/music|dance|song|dj/.test(title)) return Music2;
  if (/toast|cocktail|drink/.test(title)) return GlassWater;
  if (/ceremony|vows|wedding|poruwa/.test(title)) return Gem;
  return PartyPopper;
}

export default function FeaturedWeddingSchedule({
  events,
  theme,
  headingFont,
  isCustomerContent = false,
}: {
  events: ScheduleEvent[];
  theme: ScheduleTheme;
  headingFont: string;
  isCustomerContent?: boolean;
}) {
  // Catalogue samples have four example rows. Customer invitations always
  // display exactly the entries provided by the editor, never sample rows.
  const visibleEvents = isCustomerContent
    ? events.filter((event) => event.title?.trim() && (event.time?.trim() || event.location?.trim()))
    : events.filter((event) => event.title?.trim());

  if (!visibleEvents.length) return null;

  const palette = palettes[theme];
  const headingStyle: CSSProperties = { color: palette.accent, fontFamily: headingFont };

  return (
    <section id="schedule-of-events" aria-label="Schedule of Events" className="relative z-10 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center sm:mb-12">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: palette.accent, fontFamily: headingFont }}>
            The Wedding Ceremony 
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl" style={headingStyle}>
            Schedule of Events
          </h2>
          <div aria-hidden="true" className="mx-auto mt-5 h-px w-24" style={{ background: palette.accent, opacity: 0.65 }} />
        </div>
        <div
          className={
            visibleEvents.length === 1
              ? "mx-auto grid max-w-xs grid-cols-1 gap-4"
              : visibleEvents.length === 2
                ? "mx-auto grid max-w-2xl grid-cols-2 gap-3 sm:gap-5"
                : visibleEvents.length === 3
                  ? "mx-auto grid max-w-4xl grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 lg:gap-5"
                  : "grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5"
          }
        >
          {visibleEvents.map((event, index) => {
            const EventIcon = getScheduleIcon(event);
            return (
              <article
                key={`${event.title}-${index}`}
                className="relative flex min-h-[13.5rem] min-w-0 flex-col items-center border px-2.5 pb-5 pt-8 text-center transition-transform duration-300 hover:-translate-y-1 sm:min-h-[15rem] sm:px-5 sm:pb-7 sm:pt-11 lg:px-4 xl:px-6"
                style={{
                  background: palette.cardBackground,
                  borderColor: palette.border,
                  borderTop: `2px solid ${palette.accent}`,
                  borderRadius: silverCandlelightArch,
                  boxShadow: palette.shadow,
                }}
              >
                <span
                  className="mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-transparent sm:h-12 sm:w-12"
                  style={{ borderColor: palette.accent, color: palette.accent }}
                >
                  <EventIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                </span>
                <span className="mb-2 block text-[11px] font-semibold tracking-[0.3em]" style={{ color: palette.accent }}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="max-w-full break-words text-base leading-snug sm:text-xl xl:text-2xl" style={{ color: palette.text, fontFamily: headingFont }}>
                  {event.title}
                </h3>
                {event.time?.trim() && (
                  <p className="mt-3 flex max-w-full flex-wrap items-center justify-center gap-1 text-xs font-semibold leading-snug sm:mt-4 sm:gap-2 sm:text-sm" style={{ color: palette.accent }}>
                    <Clock3 className="h-4 w-4 shrink-0" aria-hidden="true" /> {event.time}
                  </p>
                )}
                {event.location?.trim() && (
                  <p className="mt-2 max-w-full text-center text-xs leading-relaxed sm:text-sm" style={{ color: palette.muted }}>
                    <span className="min-w-0 break-words">{event.location}</span>
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
