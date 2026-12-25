"use client";

import { Bot, CheckCircle2, MessageSquare, Radio, ShieldCheck, Workflow } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

const HIGHLIGHTS = [
  {
    icon: MessageSquare,
    title: "Shared Team Inbox",
    desc: "Collaborate across agents on one official WhatsApp Business number.",
  },
  {
    icon: Radio,
    title: "High-Deliverability Broadcasts",
    desc: "Send Meta-approved template campaigns with live read & delivery tracking.",
  },
  {
    icon: Workflow,
    title: "Visual Flow Builder & Automations",
    desc: "Automate lead qualification, routing, and follow-ups without code.",
  },
  {
    icon: Bot,
    title: "AI Reply & Knowledge Base",
    desc: "Draft instant replies and resolve FAQs with your own AI keys.",
  },
];

export function AuthSplitShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex justify-center lg:justify-start">
            <BrandLogo size="lg" />
          </div>
          {children}
        </div>
      </div>

      <div className="relative hidden overflow-hidden border-l border-border bg-gradient-to-br from-emerald-950 via-slate-950 to-slate-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          Official WhatsApp Business Cloud API
        </div>

        <div className="relative z-10 max-w-lg space-y-8">
          <div className="space-y-3">
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-white">
              Turn every WhatsApp conversation into revenue.
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              WaPulse brings your team inbox, broadcasts, sales pipelines, visual chatbot flows, and AI agents into one fast workspace.
            </p>
          </div>

          <div className="grid gap-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-300">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            End-to-end encrypted tokens
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Role-based team access
          </span>
        </div>
      </div>
    </div>
  );
}
