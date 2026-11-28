"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { GOLDEN_SPLENDOR_CONFIG } from "@/data/goldenSplendorConfig";

export default function HostDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/cutom-invite/auth", { cache: "no-store" })
      .then((response) => {
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("Could not verify your host session.");
      })
      .catch(() => {
        if (active) setSessionError("Could not verify your host session. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const signOut = async () => {
    await fetch("/api/cutom-invite/auth", { method: "DELETE" });
    router.replace("/login");
  };

  if (checkingSession || sessionError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF3E3] px-5 text-[#3C2A10]">
        <div className="max-w-md rounded-3xl border border-[#d6bd8b] bg-white/70 p-8 text-center shadow-xl">
          <p className="font-serif text-2xl">{checkingSession ? "Opening your host dashboard" : "Session check failed"}</p>
          {sessionError && <p className="mt-3 text-sm text-red-800" role="alert">{sessionError}</p>}
          {sessionError && <button className="mt-5 rounded-full bg-[#87611c] px-5 py-2 text-sm text-white" onClick={() => window.location.reload()}>Try again</button>}
        </div>
      </main>
    );
  }

  const navClass = (href: string) => `rounded-full px-4 py-2 text-sm transition ${
    pathname === href ? "bg-[#7d591c] text-white" : "text-[#5d492b] hover:bg-[#f1e7d2]"
  }`;

  return (
    <div className="min-h-screen bg-[#FAF3E3] text-[#3C2A10]">
      <header className="border-b border-[#e4d4b5] bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div>
            <p className="font-serif text-xl font-semibold">{GOLDEN_SPLENDOR_CONFIG.coupleNames.join(" & ")}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-[#8c6d2a]">Wedding host dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <nav aria-label="Dashboard" className="flex rounded-full bg-[#f7f0e2] p-1">
              <Link href="/dashboard" className={navClass("/dashboard")}>Guest list</Link>
              <Link href="/dashboard/rsvps" className={navClass("/dashboard/rsvps")}>RSVPs</Link>
            </nav>
            <button type="button" onClick={signOut} className="rounded-full border border-[#d6bd8b] px-4 py-2 text-sm hover:bg-white">
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">{children}</main>
    </div>
  );
}
