'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageSquare, X, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">WaPulse Team</p>
                <p className="text-[11px] text-emerald-100">Typically replies in minutes</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat widget"
              className="rounded-md p-1 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 p-4">
            <div className="rounded-xl rounded-tl-sm border border-border bg-muted/50 p-3 text-xs leading-relaxed text-foreground">
              Hi there! Ready to launch WhatsApp broadcasts, AI auto-replies, and chatbot flows with WaPulse?
            </div>
            <div className="grid gap-2">
              <Link href="/signup" onClick={() => setOpen(false)}>
                <Button size="sm" className="w-full justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    Start Free 14-Day Trial
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
              <Link href="/book-demo" onClick={() => setOpen(false)}>
                <Button variant="outline" size="sm" className="w-full justify-between">
                  Book a Live Demo
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Chat with WaPulse"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30 transition-transform hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>
    </div>
  );
}
