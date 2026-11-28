"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import GoldenSplendor from "@/components/templates/GoldenSplendor";
import { normalizeGuestName } from "@/components/templates/GuestPersonalization";
import { makeWhatsappRsvpLink, readRsvpAnswers } from "@/components/templates/ExtraRsvpFields";
import { GOLDEN_SPLENDOR_CONFIG } from "@/data/goldenSplendorConfig";

const INVITATION_TIME_ZONE = "Asia/Colombo";

function normalizeInvitationDate(value: string) {
  const trimmedValue = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)) return `${trimmedValue}T00:00:00+05:30`;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(trimmedValue)) return `${trimmedValue}+05:30`;
  return trimmedValue;
}

function formatGateDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: INVITATION_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(normalizeInvitationDate(date)));
}

function GoldParticlesCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const colors = ["#dcae63", "#e8c97a", "#f0d896", "#c99a48", "#b8852e"];

    const particles = Array.from({ length: 35 }, () => ({
      x: Math.random() * W,
      y: H + Math.random() * H * 0.3,
      size: 2 + Math.random() * 5,
      speedX: -0.4 + Math.random() * 0.8,
      speedY: -(0.6 + Math.random() * 1.2),
      alpha: 0.4 + Math.random() * 0.5,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    function tick() {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.y < -20) {
          p.y = H + 10;
          p.x = Math.random() * W;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    tick();
  }, []);

  useEffect(() => {
    if (!active) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, draw]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 30,
        pointerEvents: "none",
      }}
    />
  );
}

function GoldenSplendorOpeningGate({
  opened,
  onOpen,
}: {
  opened: boolean;
  onOpen: () => void;
}) {
  const [isOpening, setIsOpening] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const config = GOLDEN_SPLENDOR_CONFIG;

  return (
    <div
      className={`opening-gate ${opened ? "opening-gate--opened" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transition: "transform 1.2s cubic-bezier(0.77, 0, 0.175, 1), opacity 1.2s ease",
        transform: opened ? "translateY(-100%)" : "translateY(0)",
        opacity: opened ? 0 : 1,
        overflow: "hidden",
        backgroundColor: "#FAF3E3",
      }}
      aria-hidden={opened}
    >
      <video
        ref={videoRef}
        src={config.introVideoUrl}
        poster={config.introVideoPoster}
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover z-0"
        onEnded={onOpen}
      />

      {/* Gradient and Border Overlays */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[26vh] z-[1]"
        style={{ background: "linear-gradient(180deg, rgba(255, 255, 255, 0.78), transparent)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[36vh] z-[1]"
        style={{ background: "linear-gradient(0deg, rgba(255, 255, 255, 0.85), transparent)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-7 z-[1]"
        style={{ border: "1px solid rgba(176, 138, 63, 0.32)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 inset-y-0 z-[1]"
        style={{ background: "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(255, 255, 255, 0.45) 100%)" }}
      />

      {/* Skip button while video is actively playing */}
      {isOpening && !opened && (
        <button
          type="button"
          onClick={onOpen}
          className="absolute top-5 right-5 z-20 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-widest uppercase transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
          style={{
            background: "rgba(0, 0, 0, 0.45)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#FFF0DF",
            boxShadow: "0 4px 14px rgba(0, 0, 0, 0.35)",
          }}
          aria-label="Skip opening animation"
        >
          Skip &rarr;
        </button>
      )}

      {/* Clickable Content Overlay */}
      <button
        type="button"
        aria-label="Tap to open the invitation"
        className={`absolute inset-0 flex h-full w-full cursor-pointer flex-col items-center justify-between px-6 py-10 text-center sm:py-14 z-10 transition-opacity duration-700 ${
          isOpening ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        onClick={() => {
          setIsOpening(true);
          const v = videoRef.current;
          if (v) {
            v.play().catch(() => {
              onOpen();
            });
            const durationSec = v.duration && !Number.isNaN(v.duration) && v.duration > 0 ? v.duration : 15;
            const fallbackMs = Math.max(durationSec * 1000 + 800, 5000);
            const timer = setTimeout(() => {
              onOpen();
            }, fallbackMs);
            v.onended = () => {
              clearTimeout(timer);
              onOpen();
            };
          } else {
            onOpen();
          }
        }}
      >
        <span
          className="relative z-[1] text-[0.72rem] uppercase tracking-[0.45em]"
          style={{
            fontFamily: "'Cinzel', Georgia, serif",
            fontWeight: 600,
            color: "#D4AF37",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.7)",
          }}
        >
          An Invitation
        </span>
        <span aria-hidden="true" />
        <div className="relative z-[1] flex flex-col items-center gap-3">
          <h2
            className="leading-tight text-[#1F1E1D]"
            style={{
              fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif",
              fontStyle: "normal",
              fontWeight: 600,
              fontSize: "clamp(2.1rem, 8.5vw, 3.6rem)",
              letterSpacing: "0.02em",
              textShadow: "0 6px 18px rgba(255, 255, 255, 0.9)",
            }}
          >
            {config.coupleNames[0]}{" "}
            <span
              style={{
                color: "#D4AF37",
                fontFamily: "'Pinyon Script', 'Great Vibes', cursive",
                fontStyle: "normal",
                fontSize: "1.25em",
                marginInline: "0.25em",
                textShadow: "0 0 16px rgba(212, 175, 55, 0.65), 0 2px 8px rgba(0, 0, 0, 0.8)",
              }}
            >
              &amp;
            </span>{" "}
            {config.coupleNames[1]}
          </h2>

          <div
            className="my-0.5 h-px w-20"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.85), transparent)",
            }}
          />

          <p
            style={{
              fontFamily: "'Cinzel', Georgia, serif",
              textTransform: "uppercase",
              letterSpacing: "0.22em",
              fontWeight: 600,
              color: "#E5C07B",
              fontSize: "clamp(0.82rem, 3.2vw, 1.05rem)",
            }}
          >
            {formatGateDate(config.weddingDate)}
          </p>

          <span
            className="mt-3 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[0.68rem] uppercase tracking-[0.3em] font-bold cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl"
            style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #FFF3CC 50%, #B8860B 100%)",
              color: "#2A1D0B",
              border: "1px solid rgba(255, 240, 200, 0.8)",
              boxShadow: "0 10px 26px rgba(184, 134, 11, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.6)",
              fontFamily: "'Cinzel', Georgia, serif",
            }}
          >
            Tap to Enter
          </span>
        </div>
      </button>
    </div>
  );
}

function GoldenSplendorPageContent() {
  const searchParams = useSearchParams();
  const guestName = normalizeGuestName(searchParams.get("g") || searchParams.get("guest"));
  const inviteToken = searchParams.get("t") || "";
  const isEmbed = searchParams.get("embed") === "1";
  const config = GOLDEN_SPLENDOR_CONFIG;

  const [verifiedGuestName, setVerifiedGuestName] = useState(guestName);
  const [invitationOpened, setInvitationOpened] = useState(isEmbed);
  const [animActive, setAnimActive] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState<"accept" | "decline" | null>(null);
  const [guestCount, setGuestCount] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState("");
  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishSent, setWishSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let active = true;
    setVerifiedGuestName(guestName);
    if (!inviteToken) return () => {
      active = false;
    };

    fetch(`/api/cutom-invite/rsvp?t=${encodeURIComponent(inviteToken)}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          if (active) setRsvpError(result.error || "This invitation link could not be verified.");
          return;
        }
        if (active && typeof result.name === "string") {
          setVerifiedGuestName(normalizeGuestName(result.name));
        }
      })
      .catch(() => {
        if (active) setRsvpError("This invitation could not be verified. Please check your connection and try again.");
      });

    return () => {
      active = false;
    };
  }, [guestName, inviteToken]);

  useEffect(() => {
    const targetDate = new Date(normalizeInvitationDate(config.weddingDate)).getTime();
    const updateCountdown = () => {
      const distance = Math.max(targetDate - Date.now(), 0);
      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((distance / (1000 * 60)) % 60),
        seconds: Math.floor((distance / 1000) % 60),
      });
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [config.weddingDate]);

  useEffect(() => {
    if (invitationOpened && !isEmbed) {
      const timer = setTimeout(() => setAnimActive(true), 800);
      return () => clearTimeout(timer);
    }
  }, [invitationOpened, isEmbed]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;
    if (musicPlaying) {
      audio.play().catch(() => {
        setMusicPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [musicPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  const handleOpen = () => {
    setInvitationOpened(true);
    if (audioRef.current && !isEmbed) {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const handleRsvpSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget as HTMLFormElement);
    const submittedGuestName = normalizeGuestName(String(formData.get("guestName") || ""));
    const rsvpGuestName = verifiedGuestName || submittedGuestName;
    if (submitted || rsvpSubmitting) return;
    if (!inviteToken) {
      setRsvpError("Please open the personalized invitation link to submit your RSVP.");
      return;
    }
    if (!rsvpStatus) {
      setRsvpError("Please choose whether you can attend.");
      return;
    }
    if (!rsvpGuestName) {
      setRsvpError("Please enter your name.");
      return;
    }

    const answers = rsvpStatus === "accept" ? readRsvpAnswers(formData, config.rsvpQuestions || []) : {};
    const guestStatus = rsvpStatus === "accept" ? "Attending" : "Declined";
    const savedCount = rsvpStatus === "accept" ? guestCount : 0;
    const whatsappUrl = config.rsvpDelivery === "whatsapp" && config.rsvpWhatsappNumber
      ? makeWhatsappRsvpLink(
        config.rsvpWhatsappNumber,
        rsvpGuestName,
        guestStatus,
        savedCount,
        config.rsvpQuestions || [],
        answers,
      )
      : null;
    const whatsappWindow = whatsappUrl ? window.open("about:blank", "_blank") : null;

    setRsvpSubmitting(true);
    setRsvpError("");
    try {
      const response = await fetch("/api/cutom-invite/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: inviteToken,
          status: rsvpStatus === "accept" ? "accepted" : "declined",
          count: savedCount,
          answers,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Your RSVP could not be recorded.");
      }

      setSubmitted(true);
      if (whatsappUrl) {
        if (whatsappWindow) whatsappWindow.location.href = whatsappUrl;
        else window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      whatsappWindow?.close();
      setRsvpError(error instanceof Error ? error.message : "Your RSVP could not be recorded. Please try again.");
    } finally {
      setRsvpSubmitting(false);
    }

  };

  const handleWishSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!wishName.trim() || !wishMessage.trim()) return;
    setWishName("");
    setWishMessage("");
    setWishSent(true);
    setTimeout(() => setWishSent(false), 2200);
  };

  return (
    <div className="min-h-screen" style={{ background: "#FAF3E3", color: "#3C2A10" }}>
      <audio ref={audioRef} src={config.musicUrl} loop preload="none" style={{ display: "none" }} />
      {!isEmbed && <GoldParticlesCanvas active={animActive} />}
      {!isEmbed && <GoldenSplendorOpeningGate opened={invitationOpened} onOpen={handleOpen} />}

      <GoldenSplendor
        isEmbed={isEmbed}
        guestName={verifiedGuestName}
        config={config}
        timeLeft={timeLeft}
        wishes={[]}
        rsvpStatus={rsvpStatus}
        setRsvpStatus={setRsvpStatus}
        rsvpError={rsvpError}
        rsvpSubmitting={rsvpSubmitting}
        guestCount={guestCount}
        setGuestCount={setGuestCount}
        submitted={submitted}
        handleRsvpSubmit={handleRsvpSubmit}
        wishName={wishName}
        setWishName={setWishName}
        wishMessage={wishMessage}
        setWishMessage={setWishMessage}
        handleWishSubmit={handleWishSubmit}
        wishSent={wishSent}
        musicPlaying={musicPlaying}
        setMusicPlaying={setMusicPlaying}
        showCouplePhoto={true}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF3E3] text-[#8C6514]">
          Loading Wedding invitation...
        </div>
      }
    >
      <GoldenSplendorPageContent />
    </Suspense>
  );
}
