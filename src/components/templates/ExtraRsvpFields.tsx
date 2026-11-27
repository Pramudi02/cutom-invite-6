"use client";

import type { RsvpQuestion } from "@/data/weddingContent";
import { getRsvpDeadlineMessage } from "@/lib/rsvpDeadlineMessage";

export function ExtraRsvpFields({ questions = [], deadline }: { questions?: RsvpQuestion[]; deadline?: string }) {
  return (
    <div className="space-y-3 text-left">
      {getRsvpDeadlineMessage(deadline) && <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-sm font-semibold text-amber-900">{getRsvpDeadlineMessage(deadline)}</p>}
      {questions.map((question) => question.type === "message" ? (
        <p key={question.id} className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-slate-800 whitespace-pre-wrap">{question.label}</p>
      ) : (
        <label key={question.id} className="block space-y-1 text-sm font-semibold text-slate-800">
          <span>{question.label}{question.required && <span className="ml-1 text-red-600">*</span>}</span>
          {question.type === "dropdown" ? (
            <select name={`rsvpExtra_${question.id}`} required={question.required} defaultValue="" className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-slate-900">
              <option value="">Select an option</option>
              {(question.options || []).map((option, index) => <option key={index} value={option}>{option}</option>)}
            </select>
          ) : question.type === "textarea" ? (
            <textarea name={`rsvpExtra_${question.id}`} required={question.required} rows={3} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900" />
          ) : (
            <input name={`rsvpExtra_${question.id}`} type={question.type === "number" ? "number" : "text"} required={question.required} className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-slate-900" />
          )}
        </label>
      ))}
    </div>
  );
}

export function readRsvpAnswers(form: FormData, questions: RsvpQuestion[] = []): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const question of questions) {
    if (question.type === "message") continue;
    const answer = String(form.get(`rsvpExtra_${question.id}`) || "").trim();
    if (answer) answers[question.id] = answer;
  }
  return answers;
}

export function makeWhatsappRsvpLink(phone: string, name: string, status: string, count: number, questions: RsvpQuestion[] = [], answers: Record<string, string> = {}) {
  const digits = phone.replace(/\D/g, "");
  if (!/^\d{9,15}$/.test(digits)) return null;
  const lines = ["RSVP Confirmation", `Name: ${name}`, `Attendance: ${status}`, `Number of guests: ${status === "Attending" ? count : 0}`];
  for (const question of questions) if (question.type !== "message" && answers[question.id]) lines.push(`${question.label}: ${answers[question.id]}`);
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}
