"use client";

import { ArrowLeft, KeyRound, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GOLDEN_SPLENDOR_CONFIG } from "@/data/goldenSplendorConfig";

function coupleUsername() {
  return GOLDEN_SPLENDOR_CONFIG.coupleNames
    .map((name) => name.trim().toLowerCase().replace(/[^a-z0-9]/g, ""))
    .join("-");
}

export default function HostLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/cutom-invite/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setError(result.error || "Sign-in could not be completed.");
        return;
      }
      router.replace("/dashboard");
    } catch {
      setError("Could not connect to the sign-in service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF3E3] px-5 py-12 text-[#3C2A10]">
      <section className="w-full max-w-md rounded-[2rem] border border-[#dbc79e] bg-white/75 p-7 shadow-[0_24px_70px_-35px_rgba(60,42,16,.45)] sm:p-10">
        <Link href="/" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8c6d2a] hover:text-[#3c2a10]">
          <ArrowLeft size={15} /> Invitation
        </Link>
        <div className="mt-9 flex h-12 w-12 items-center justify-center rounded-full bg-[#f5ecd8] text-[#8c6d2a]">
          <LockKeyhole size={21} />
        </div>
        <p className="mt-6 text-[10px] uppercase tracking-[0.35em] text-[#8c6d2a]">Private host access</p>
        <h1 className="mt-2 font-serif text-4xl">Welcome back</h1>
        <p className="mt-3 text-sm leading-6 text-[#765f3e]">
          Sign in to manage your guest list and review replies.
        </p>

        <form onSubmit={submitLogin} className="mt-8 space-y-5">
          <label className="block text-sm font-medium">
            Username
            <span className="mt-2 flex items-center gap-3 rounded-xl border border-[#dbc79e] bg-white px-4 focus-within:ring-2 focus-within:ring-[#b78b3c]/40">
              <KeyRound size={17} className="text-[#9b7a3d]" />
              <input
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder={coupleUsername()}
                className="min-w-0 flex-1 bg-transparent py-3.5 text-sm outline-none"
              />
            </span>
          </label>
          <label className="block text-sm font-medium">
            Wedding date
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="YYYYMMDD"
              className="mt-2 w-full rounded-xl border border-[#dbc79e] bg-white px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-[#b78b3c]/40"
            />
            <span className="mt-2 block text-xs font-normal text-[#8c7655]">Enter the wedding date as YYYYMMDD.</span>
          </label>
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#7d591c] px-5 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-[#624311] disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
